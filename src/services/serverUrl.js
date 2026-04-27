export const getDefaultServerUrl = () => {
  // Hardcoded production server URL for ScreenMates MVP
  // Using the server IP from deploy configs to ensure zero-config for end users.
  return 'http://100.77.114.31:3001';
};