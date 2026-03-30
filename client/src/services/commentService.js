import axios from "axios";

const API = "http://localhost:5000/api/comments";

export const addComment = async (resourceId, comment, token) => {
  const res = await axios.post(
    API,
    { resourceId, comment },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

export const getComments = async (resourceId) => {
  const res = await axios.get(`${API}?resourceId=${resourceId}`);
  return res.data;
};