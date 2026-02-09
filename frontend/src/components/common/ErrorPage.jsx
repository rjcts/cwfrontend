// ErrorPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const ErrorPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        maxWidth: '500px',
        width: '100%',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '64px',
          fontWeight: '300',
          margin: '0 0 12px 0',
          color: '#000'
        }}>
          404
        </h1>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '400',
          margin: '0 0 16px 0',
          color: '#333'
        }}>
          Page Not Found
        </h2>
        <p style={{
          fontSize: '14px',
          color: '#666',
          margin: '0 0 32px 0',
          lineHeight: '1.6'
        }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <button
          onClick={() => navigate("/")}
          style={{
            padding: '10px 24px',
            fontSize: '14px',
            backgroundColor: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '500',
            transition: 'opacity 0.2s'
          }}
          onMouseOver={(e) => e.target.style.opacity = '0.8'}
          onMouseOut={(e) => e.target.style.opacity = '1'}
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
};

export default ErrorPage;
