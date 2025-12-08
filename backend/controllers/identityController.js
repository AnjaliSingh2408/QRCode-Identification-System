import identityService from "../services/identityService.js";

const createIdentity = async (req, res) => {
  try {
    const { name, role, email } = req.body;
    const result = await identityService.createIdentity(name, role, email);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default { createIdentity };
