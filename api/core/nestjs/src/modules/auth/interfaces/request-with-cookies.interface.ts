export interface RequestWithCookies {
  cookies?: {
    [name: string]: string | undefined;
  };
}
