// Simple controller for /health route
exports.getHealth = (req, res) => {
  res.status(200).send("OK");
};