import { getBaseUrl } from "../../config";

const baseUrl = getBaseUrl();

export default {
  loginUrl: `${baseUrl}/auth/login`,
  homeUrl: `${baseUrl}/cms/portfolio`,
};

export const geolocation = {
  latitude: process.env.LATITUDE ? parseFloat(process.env.LATITUDE) : 12.971598,
  longitude: process.env.LONGITUDE
    ? parseFloat(process.env.LONGITUDE)
    : 77.594566,
};

export const KPI = {
  Total_Export: 'div.sg-export-active-pw.ant-col.ant-col-xs-24.ant-col-sm-24.ant-col-md-24.ant-col-lg-24.ant-col-xl-24',
  Wind_export: ' div.sg-export-grid-col.ant-col.ant-col-xs-12.ant-col-sm-12.ant-col-md-8.ant-col-lg-8.ant-col-xl-10.ant-col-xxl-10.ng-star-inserted > div.sg-export-value',
  Solar_Export: ' div.ant-col.ant-col-xs-24.ant-col-sm-24.ant-col-md-24.ant-col-lg-24.ant-col-xl-16.ant-col-xxl-16 > div:nth-child(1) > div:nth-child(3) > div',
  greeting: 'div.ant-col.ant-col-xs-24.ant-col-sm-24.ant-col-md-24.ant-col-lg-24.ant-col-xl-10 > span > div > div:nth-child(1)',
  activePower: 'div:nth-child(3) > div:nth-child(1) > div.sg-export-value',
  CUF_PLF: 'div:nth-child(3) > div:nth-child(2) > div.sg-export-value',
  solarPR: 'div:nth-child(3) > div:nth-child(3) > div.sg-export-value',
  windSpeed: 'div:nth-child(3) > div:nth-child(4) > div.sg-export-value',
  revenue: 'div:nth-child(5) > div:nth-child(1) > div.sg-export-value',
  co2: 'div:nth-child(5) > div:nth-child(2) > div.sg-export-value',
  trees: 'div:nth-child(5) > div:nth-child(4) > div.sg-export-value',
};
export const SOLAR_KPI = {
  Total_Export: 'div.sg-export-active-pw.ant-col.ant-col-xs-24.ant-col-sm-24.ant-col-md-24.ant-col-lg-24.ant-col-xl-24',
  Solar_Export: 'div:nth-child(1) > div.sg-export-grid-col.ant-col.ng-star-inserted > div',
  greeting: 'div.ant-col.ant-col-xs-24.ant-col-sm-24.ant-col-md-24.ant-col-lg-24.ant-col-xl-10 > span > div > div:nth-child(1)',
  activePower: 'div:nth-child(3) > div:nth-child(1) > div.sg-export-value',
  CUF: 'div:nth-child(3) > div:nth-child(2) > div.sg-export-value',
  solarPR: 'div:nth-child(3) > div:nth-child(3) > div.sg-export-value',
  Yield: ' div:nth-child(3) > div:nth-child(4) > div.sg-export-value',
  revenue: 'div:nth-child(5) > div:nth-child(1) > div.sg-export-value',
  co2: 'div:nth-child(5) > div:nth-child(2) > div.sg-export-value',
  trees: 'div:nth-child(5) > div:nth-child(4) > div.sg-export-value',
};

