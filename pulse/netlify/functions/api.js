const { EventEmitter } = require("events");
const { Readable } = require("stream");
const app = require("../../attendence-backend/app");

function isBinaryContentType(contentType = "") {
  const lower = String(contentType).toLowerCase();
  return (
    lower.includes("spreadsheetml") ||
    lower.includes("octet-stream") ||
    lower.includes("pdf") ||
    lower.includes("image/") ||
    lower.includes("zip")
  );
}

function buildRequestPath(event) {
  let cleanPath = event.path || "/";
  if (cleanPath.startsWith("/.netlify/functions/api")) {
    cleanPath = cleanPath.replace(/^\/\.netlify\/functions\/api/, "/api") || "/api";
  } else if (!cleanPath.startsWith("/api") && cleanPath !== "/") {
    cleanPath = `/api${cleanPath.startsWith("/") ? "" : "/"}${cleanPath}`;
  }

  let qs = "";
  if (event.rawQuery) {
    qs = `?${event.rawQuery}`;
  } else if (
    event.multiValueQueryStringParameters &&
    Object.keys(event.multiValueQueryStringParameters).length
  ) {
    const params = new URLSearchParams();
    for (const [key, vals] of Object.entries(event.multiValueQueryStringParameters)) {
      for (const val of Array.isArray(vals) ? vals : [vals]) {
        if (val !== undefined && val !== null) params.append(key, String(val));
      }
    }
    const str = params.toString();
    if (str) qs = `?${str}`;
  } else if (event.queryStringParameters && Object.keys(event.queryStringParameters).length) {
    qs = `?${new URLSearchParams(event.queryStringParameters).toString()}`;
  }

  return `${cleanPath}${qs}`;
}

exports.handler = (event, context) => {
  if (context) {
    context.callbackWaitsForEmptyEventLoop = false;
  }

  return new Promise((resolve) => {
    const bodyBuffer = event.body
      ? Buffer.from(event.body, event.isBase64Encoded ? "base64" : "utf8")
      : Buffer.alloc(0);

    const req = new Readable({
      read() {
        this.push(bodyBuffer);
        this.push(null);
      },
    });

    req.method = event.httpMethod || "GET";
    req.url = buildRequestPath(event);
    req.originalUrl = req.url;
    req.headers = {};
    for (const [k, v] of Object.entries(event.headers || {})) {
      if (v !== undefined) req.headers[k.toLowerCase()] = v;
    }

    // Netlify decodes event.body before invoking the handler; keep content-length accurate
    delete req.headers["content-encoding"];
    if (bodyBuffer.length > 0) {
      req.headers["content-length"] = String(bodyBuffer.length);
    } else {
      delete req.headers["content-length"];
    }

    const clientIp =
      req.headers["x-nf-client-connection-ip"] ||
      req.headers["x-forwarded-for"] ||
      "127.0.0.1";
    req.socket = { remoteAddress: clientIp, encrypted: true };
    req.connection = req.socket;

    const resHeaders = {};
    const chunks = [];
    let settled = false;

    const res = new EventEmitter();
    res.statusCode = 200;
    res.headersSent = false;
    res.finished = false;
    res.writableEnded = false;

    res.setHeader = function setHeader(name, value) {
      resHeaders[String(name).toLowerCase()] = value;
    };
    res.getHeader = function getHeader(name) {
      return resHeaders[String(name).toLowerCase()];
    };
    res.getHeaders = function getHeaders() {
      return { ...resHeaders };
    };
    res.hasHeader = function hasHeader(name) {
      return Object.prototype.hasOwnProperty.call(resHeaders, String(name).toLowerCase());
    };
    res.removeHeader = function removeHeader(name) {
      delete resHeaders[String(name).toLowerCase()];
    };
    res.writeHead = function writeHead(code, reasonOrHeaders, maybeHeaders) {
      this.statusCode = code;
      this.headersSent = true;
      const hdrs =
        typeof reasonOrHeaders === "object" && reasonOrHeaders !== null
          ? reasonOrHeaders
          : maybeHeaders || {};
      for (const [k, v] of Object.entries(hdrs)) {
        resHeaders[String(k).toLowerCase()] = v;
      }
      return this;
    };
    res.write = function write(chunk, encoding, cb) {
      const callback = typeof encoding === "function" ? encoding : cb;
      if (chunk) {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(String(chunk), typeof encoding === "string" ? encoding : "utf8")
        );
      }
      if (typeof callback === "function") callback();
      return true;
    };
    res.end = function end(chunk, encoding, cb) {
      const callback =
        typeof chunk === "function" ? chunk : typeof encoding === "function" ? encoding : cb;
      if (settled) {
        if (typeof callback === "function") callback();
        return this;
      }
      settled = true;

      if (chunk && typeof chunk !== "function") {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(String(chunk), typeof encoding === "string" ? encoding : "utf8")
        );
      }

      this.headersSent = true;
      this.finished = true;
      this.writableEnded = true;
      this.emit("finish");
      if (typeof callback === "function") callback();

      const buffer = Buffer.concat(chunks);
      const scalarHeaders = {};
      const multiValueHeaders = {};
      for (const [k, v] of Object.entries(resHeaders)) {
        if (Array.isArray(v)) {
          multiValueHeaders[k] = v.map(String);
        } else if (v !== undefined) {
          scalarHeaders[k] = String(v);
        }
      }

      const contentType = scalarHeaders["content-type"] || "";
      const binary = isBinaryContentType(contentType);

      resolve({
        statusCode: this.statusCode || 200,
        headers: scalarHeaders,
        ...(Object.keys(multiValueHeaders).length ? { multiValueHeaders } : {}),
        body: binary ? buffer.toString("base64") : buffer.toString("utf8"),
        isBase64Encoded: binary,
      });
      return this;
    };

    try {
      app(req, res);
    } catch (err) {
      if (!settled) {
        settled = true;
        resolve({
          statusCode: 500,
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ error: err.message || "Internal server error" }),
        });
      }
    }
  });
};
