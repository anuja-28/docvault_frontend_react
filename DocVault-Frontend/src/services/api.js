const API_URL = "http://localhost:9091";

export async function apiRequest(endpoint, options = {}) {

  const token = localStorage.getItem("token");

  const headers = {
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(API_URL + endpoint, {
    ...options,
    headers
  });

  return response;
}