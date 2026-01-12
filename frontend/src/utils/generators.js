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

export const generatePolicyId = () => {
  const prefix = "HLT";
  
  // Generates 3 random uppercase characters
  const randomChars = Math.random()
    .toString(36)
    .substring(2, 5)
    .toUpperCase();
  
  // Generates 4 random digits
  const randomDigits = Math.floor(1000 + Math.random() * 9000).toString();
    
  return `${prefix}-${randomChars}-${randomDigits}`;
};

export const generatePolicyholderId = async () => {
  const prefix = "CW";
  const year = new Date().getFullYear();
  
  // Function to generate a random 4-digit number
  const generateRandomDigits = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };
  
  // Function to check if ID exists in database
  const checkIdExists = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/users?id=${id}`);
      const data = await response.json();
      return data && data.length > 0;
    } catch (error) {
      console.error('Error checking ID existence:', error);
      return false;
    }
  };
  
  // Generate unique ID
  let newId;
  let exists = true;
  
  while (exists) {
    const randomDigits = generateRandomDigits();
    newId = `${prefix}-${year}-${randomDigits}`;
    exists = await checkIdExists(newId);
  }
  
  return newId;
};