// Every API route lives under /api, so the frontend's own paths, such as /problems/two-sum, never collide with one.
// Code that writes a path into a response (a cookie's Path, a Location header) reads it from here.
export const API_PREFIX = 'api';
