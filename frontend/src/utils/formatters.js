
export const getFullName = (name) => {
  return [name?.firstName, name?.middleName, name?.lastName]
    .filter(Boolean)
    .join(" ") || "-";
};



export const formatAddress = (address) => {
  if (!address) return "";

  const { roomNo, street, city, state, zipCode } = address;

  const mainAddress = [roomNo, street, city, state]
    .filter(part => part && part.trim() !== "")
    .join(', ');

  return zipCode ? `${mainAddress} - ${zipCode}` : mainAddress;
}



export const formatUserPolicyDetails = (registeredPolicies, allPolicies) => {
  if (!registeredPolicies || !allPolicies) return [];

  return registeredPolicies.map(userPolicy => {
    const masterDetails = allPolicies.find(master => master.policyNumber === userPolicy.policyNumber);
    return { ...masterDetails, ...userPolicy };
  });
}


export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === '') return '₹0.00';

  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(numericAmount)) return '₹0.00';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
};

export const formatPremium = (premium) => {
  if (premium === null || premium === undefined || premium === '') return '₹0/month';

  const numericPremium = typeof premium === 'string' ? parseFloat(premium) : premium;

  if (isNaN(numericPremium)) return '₹0/month';

  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericPremium);

  return `${formattedAmount}/month`;
};