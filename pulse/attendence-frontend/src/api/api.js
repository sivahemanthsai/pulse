import axios from "axios";

export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "/api";

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes("/auth/")) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("userId");
      localStorage.removeItem("userProfile");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

// System & Landing
export const getHealth = () => API.get("/health");
export const submitDemoRequest = (payload) => API.post("/demo-request", payload);
export const getSubjects = () => API.get("/subjects");
export const createSubject = (payload) => API.post("/subjects", payload);
export const getMe = () => API.get("/auth/me");

// Auth & Profile
export const login = (formData) => API.post(`/auth/login/${formData.role}`, formData);
export const signup = (formData) => API.post(`/auth/signup/${formData.role}`, formData);
export const demoLogin = (role) => API.post(`/auth/demo/${role}`);
export const getProfile = (role, id) => API.get(`/auth/profile/${role}/${id}`);
export const updateProfile = (role, id, payload) =>
  API.put(`/auth/profile/${role}/${id}`, payload);

// Tasks
export const createTask = (taskData) => API.post("/tasks", taskData);
export const getTasks = (studentId) =>
  API.get(`/tasks${studentId ? `?student_id=${studentId}` : ""}`);
export const getAssignedTasks = (studentId) => API.get(`/tasks?student_id=${studentId}`);
export const getTaskDetails = (id, studentId) => {
  const role = localStorage.getItem("role") || "student";
  let url = `/tasks/${id}?role=${role}`;
  if (role === "student" && studentId) {
    url += `&student_id=${studentId}`;
  }
  return API.get(url);
};
export const updateTask = (id, taskData) => API.put(`/tasks/${id}`, taskData);
export const deleteTask = (id) => API.delete(`/tasks/${id}`);

// Submissions
export const listSubmissions = (studentId) =>
  API.get(`/submissions${studentId ? `?student_id=${studentId}` : ""}`);

export const submitTask = (id, formData) => {
  const studentId = localStorage.getItem("userId");
  if (studentId && !formData.get("student_id")) {
    formData.append("student_id", studentId);
  }
  return API.post(`/submissions/${id}/submit`, formData);
};

export const gradeSubmission = (submissionId, payload) =>
  API.put(`/submissions/${submissionId}/grade`, payload);

export const getSubmissionFileUrl = (submissionId) =>
  `${API_BASE_URL}/submissions/${submissionId}/file`;

// Attendance (Task + Session Register)
export const getAttendance = (taskId) => API.get(`/attendance/${taskId}`);
export const markAttendance = (taskId, payload) =>
  API.put(`/attendance/${taskId}/mark`, payload);
export const getSessionAttendance = (subjectId, date) =>
  API.get(`/attendance/session?subject_id=${subjectId}&date=${date}`);
export const saveSessionAttendance = (payload) =>
  API.post("/attendance/session", payload);

export const exportAttendance = (taskId) =>
  API.get(`/attendance/${taskId}/export`, { responseType: "blob" });
export const exportAllAttendance = () =>
  API.get("/attendance/export/all", { responseType: "blob" });

// Analytics
export const getFacultyAnalytics = () => API.get("/analytics/faculty");
export const getStudentAnalytics = (studentId) =>
  API.get(`/analytics/student/${studentId}`);

function getCustomAiConfig() {
  return {
    customProvider: localStorage.getItem("pulsetask_ai_provider") || "",
    customApiKey: localStorage.getItem("pulsetask_ai_key") || "",
  };
}

// AI Services
export const sendAiChat = (payload) =>
  API.post("/ai/chat", { ...getCustomAiConfig(), ...payload });
export const generateAiTaskDraft = (payload) =>
  API.post("/ai/generate-task", { ...getCustomAiConfig(), ...payload });
export const getAiAnalyticsInsights = (payload = {}) =>
  API.post("/ai/analytics-insights", { ...getCustomAiConfig(), ...payload });
export const analyzeAiDraft = (payload) => API.post("/ai/analyze-draft", payload);

export default API;
