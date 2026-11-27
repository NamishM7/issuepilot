
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});


// const api = axios.create({
//   baseURL:
//     import.meta.env.VITE_API_BASE_URL ||
//     "http://127.0.0.1:8000/api/v1",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

export async function getIssueTrends(owner: string, repo: string) {
  const response = await api.get(
    `/analytics/repositories/${owner}/${repo}/trends`
  );
  return response.data;
}

export async function getLabelAnalytics(owner: string, repo: string) {
  const response = await api.get(
    `/analytics/repositories/${owner}/${repo}/labels`
  );
  return response.data;
}


export default api;
