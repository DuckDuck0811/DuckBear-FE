export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

let refreshInFlight = null;

async function rotateRefreshToken(failedAccessToken) {
  if (!refreshInFlight) {
    const rotate = async () => {
      const currentAccessToken = localStorage.getItem("accessToken");
      if (currentAccessToken && currentAccessToken !== failedAccessToken) {
        window.dispatchEvent(
          new CustomEvent("auth:token-refreshed", {
            detail: {
              accessToken: currentAccessToken,
              refreshToken: localStorage.getItem("refreshToken"),
            },
          }),
        );
        return currentAccessToken;
      }
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) return null;
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
        if (response.status === 401) return null;
        if (!response.ok) throw new Error("Unable to refresh session.");
        const tokens = await response.json();
        localStorage.setItem("accessToken", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);
        window.dispatchEvent(
          new CustomEvent("auth:token-refreshed", { detail: tokens }),
        );
        return tokens.accessToken;
      } catch {
        throw new Error("Không thể làm mới phiên do mất kết nối.");
      }
    };
    const lockedRotate = () =>
      navigator.locks
        ? navigator.locks.request("duckbear-auth-refresh", rotate)
        : rotate();
    refreshInFlight = lockedRotate().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}
/**
 * Hàm gọi API dùng native fetch
 * @param {string} path - Đường dẫn API (ví dụ: '/auth/login', '/books')
 * @param {object} options - Cấu hình { method, body, headers }
 * @returns {Promise<any>}
 */
export async function api(
  path,
  { method = "GET", body, headers = {}, signal } = {},
) {
  const token = localStorage.getItem("accessToken");

  const reqHeaders = {
    "Content-Type": "application/json",
    ...headers,
  };

  const isAuthEndpoint =
    path.includes("/auth/login") ||
    path.includes("/auth/register") ||
    path.includes("/auth/password/") ||
    path.includes("/auth/google") ||
    path.includes('/auth/refresh') ||
    path.endsWith('/auth/logout');
  if (token && !isAuthEndpoint) {
    reqHeaders["Authorization"] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers: reqHeaders,
    signal,
  };

  if (body !== undefined) {
    options.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let response;
  const send = () => fetch(url, options);
  try {
    response = await send();
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new Error(
      "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.",
    );
  }

  // 401: Chưa đăng nhập hoặc token hết hạn
  if (response.status === 401) {
    if (path.includes("/auth/google")) {
      throw new Error(
        "Không xác thực được tài khoản Google. Vui lòng thử lại.",
      );
    }
    if (!isAuthEndpoint) {
      const newAccessToken = await rotateRefreshToken(token);
      if (newAccessToken) {
        reqHeaders.Authorization = `Bearer ${newAccessToken}`;
        response = await send();
      }
      if (response.status === 401) {
        window.dispatchEvent(new Event("auth:session-expired"));
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        if (window.location.pathname !== "/login") window.location.href = "/login";
      }
    }
    if (response.status === 401) {
      throw new Error(
        "Sai email hoặc mật khẩu, hoặc phiên đăng nhập đã hết hạn.",
      );
    }
  }
  // 403: Không đủ quyền
  if (response.status === 403) {
    let message = "Bạn không có quyền thực hiện thao tác này";
    try {
      const data = await response.json();
      if (Array.isArray(data?.message)) message = data.message.join(", ");
      else if (typeof data?.message === "string") message = data.message;
    } catch {
      // Keep the generic message when the server returned no JSON body.
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  // Parse nội dung trả về
  let data = null;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    try {
      data = await response.text();
    } catch {
      data = null;
    }
  }

  // Kiểm tra lỗi nếu status >= 400
  if (!response.ok) {
    let errorMessage = "Đã có lỗi xảy ra. Vui lòng thử lại.";
    if (data && data.message) {
      if (Array.isArray(data.message)) {
        errorMessage = data.message.join(", ");
      } else {
        errorMessage = data.message;
      }
    }
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}

api.get = (path, options = {}) => api(path, { ...options, method: "GET" });
api.post = (path, body, options = {}) =>
  api(path, { ...options, method: "POST", body });
api.put = (path, body, options = {}) =>
  api(path, { ...options, method: "PUT", body });
api.patch = (path, body, options = {}) =>
  api(path, { ...options, method: "PATCH", body });
api.delete = (path, options = {}) =>
  api(path, { ...options, method: "DELETE" });

export default api;
