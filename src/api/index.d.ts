/**
 * 声明接口返回值相关的类型
 *
 * 使用
 */
declare namespace API {
  export interface City {
    cityId: number;
    name: string;
    pingyin: string;
    role: string;
    filmType: { name: string; value: number; nation: string; poster: string };
  }
  export interface CityResp {
    cities: City;
  }
  export interface FilmsResp {
    films: any[];
    total: number;
    pageNum: number;
    pageSize: number;
  }
}
