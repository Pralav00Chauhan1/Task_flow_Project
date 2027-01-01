/**
 * Health check handler to verify API availability.
 */
export const getHealthStatus = (req, res) => {
  res.status(200).json({
    success: true,
    service: 'TaskFlow API',
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
};
