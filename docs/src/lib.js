export const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");
export const thumb = (url, w = 128) => url.replace("/upload/", `/upload/w_${w},c_limit,q_auto,f_auto/`);
