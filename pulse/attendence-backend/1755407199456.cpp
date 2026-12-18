#include<stdio.h>
int main()
{
	int a[5]={21,33,65,1,5};
	for(int i=0;i<5;i++)
	{
		int key=a[i];
		int j=i-1;
		while(j>=0&& a[j]>key)
		{
			a[j+1]=a[j];
			j--;
		}
		a[j+1]=key;
	}
	for(int i=0;i<5;i++)
	{
		printf("%d\n",a[i]);
	}
}
