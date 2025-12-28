export const generateClaimId = () => {
  const prefix = "CLM";
  const year = new Date().getFullYear();
  
  // Generates 5 random alphanumeric characters
  const randomStr = Math.random()
    .toString(36)
    .substring(2, 7)
    .toUpperCase();
    
  return `${prefix}-${year}-${randomStr}`;
};