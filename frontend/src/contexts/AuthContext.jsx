import { createContext, useState, useContext } from 'react';
import { mockProfileData  } from '../constants/mockProfileData';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState( mockProfileData );

  const login = (user) => {
    setUser(user);
  };

  const logout = () => setUser( mockProfileData );

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
