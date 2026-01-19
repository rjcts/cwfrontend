import { createContext, useState, useContext } from 'react';
import { mockProfileData  } from '../constants/mockProfileData';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState( mockProfileData );

  const login = (user) => {
    setUser(user);
  };

  const logout = () => setUser( mockProfileData );

  const updateUser = (updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
