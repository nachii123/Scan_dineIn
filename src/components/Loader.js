import React from 'react';

function Loader({ text, fullScreen = false }) {
  const inner = (
    <div className="app-loader">
      <div className="app-loader-ring" />
      {text && <span className="app-loader-text">{text}</span>}
    </div>
  );

  if (fullScreen) {
    return <div className="app-loader-fullscreen">{inner}</div>;
  }

  return inner;
}

export default Loader;
