import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Currency } from '../currency.model';

@Injectable({
  providedIn: 'root',
})
export class CurrencyServiceComponent {
  private currencies: Currency[] = [];
  private lastUpdate: string = '';

  constructor(private http: HttpClient) {}

  public getCurrencies(): Currency[] {
    return this.currencies;
  }

  public getLastUpdate(): string {
    return this.lastUpdate;
  }

  public getCurrenciesPromise(): Promise<Currency[]> {
    return new Promise<Currency[]>((resolve, reject) => {
      if (this.currencies.length == 0) {
        console.log('Fetching currency rates...');
        this.http.get<any>('https://open.er-api.com/v6/latest/USD').subscribe(
          (data) => {
            console.log('Received exchange rates:', data);
            for (var key in data.rates) {
              var value = data.rates[key];
              let currency: Currency = {
                rate: value,
                full_name: '',
                name: key,
                symbol: '',
              };
              this.currencies.push(currency);
            }
            this.lastUpdate = data.time_last_update_utc;

            console.log('Fetching currency details...');
            this.http.get<any>('https://restcountries.com/v3.1/all?fields=currencies').subscribe(
              (countryData) => {
                console.log('Received currency details:', countryData);
                countryData.forEach((country: any) => {
                  if (country.currencies) {
                    let name = Object.keys(country.currencies)[0];
                    var index = this.currencies.findIndex((element) => element.name == name);
                    if (index != -1) {
                      this.currencies[index] = {
                        ...this.currencies[index],
                        full_name: country.currencies[name].name,
                        symbol: country.currencies[name].symbol || '',
                      };
                    }
                  }
                });
                resolve(this.currencies);
              },
              (error) => {
                reject(error);
              }
            );
          },
          (error) => {
            reject(error);
          }
        );
      } else {
        resolve(this.currencies);
      }
    });
  }
}
