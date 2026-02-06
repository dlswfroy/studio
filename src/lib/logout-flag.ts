// This flag is used to signal a logout is in progress to prevent race conditions
// with Firestore listeners.
let isLoggingOut = false;

export const setLogoutFlag = () => {
  isLoggingOut = true;
};

export const clearLogoutFlag = () => {
  isLoggingOut = false;
};

export const isLogoutInProgress = () => {
  return isLoggingOut;
};
