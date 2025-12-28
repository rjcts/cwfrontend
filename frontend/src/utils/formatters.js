
export const getFullName = (name) => {
  return [name?.firstName, name?.middleName, name?.lastName]
    .filter(Boolean)
    .join(" ") || "-";
};

export const formatAddress = (address) => {
  if(!address) return "";

  const { roomNo, street, city, state, zipCode } = address;
  
  const mainAddress = [roomNo, street, city, state]
    .filter(part => part && part.trim() !== "")
    .join(', ');

  return zipCode ? `${mainAddress} - ${zipCode}` : mainAddress;
}