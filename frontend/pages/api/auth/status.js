export default async function handler(req, res) {
  try {
    const response = await fetch('http://localhost:5000/api/auth/status');
    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(200).json({ googleAuthEnabled: false });
  }
}
