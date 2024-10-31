export interface ClientInfo {
  ipAddress?: string;
  ipCountry?: string;
  device?: string;
  operatingSystem?: string;
  browser?: string;
  userId?: string | number;
  userAgent?: string;
  acceptLanguage?: string;
  sessionId?: string;
  visitorId?: string;
  referer?: string;
}
