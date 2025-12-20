
export const getFullName = (name) => {
  return [name?.firstName, name?.middleName, name?.lastName]
    .filter(Boolean)
    .join(" ") || "-";
};