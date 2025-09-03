import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Currency } from './currency.model';
import { CurrencyServiceComponent } from './currency-service/currency-service.component';
import { CurrencySelectorComponent } from './currency-selector/currency-selector.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, CurrencySelectorComponent],
})
export class AppComponent implements OnInit {
  title = 'Currency Converter';
  public isDataAvailable = false;
  public failedToLoad = false;

  private _from: Currency | null = null;
  private _to: Currency | null = null;
  public amount_value: number = 1.0;

  public resultFrom: string = '';
  public resultTo: string = '';
  public resultInfo: string = '';
  public isResult = false;
  public lastUpdate: string = '';
  public currencies: Currency[] = [];

  constructor(private service: CurrencyServiceComponent) {}

  get from(): Currency | null {
    return this._from;
  }

  get to(): Currency | null {
    return this._to;
  }

  public selectFrom = (currency: Currency): void => {
    this._from = currency;
    if (this.isResult && this._to) {
      this.exchange();
    }
  };

  public selectTo = (currency: Currency): void => {
    this._to = currency;
    if (this.isResult && this._from) {
      this.exchange();
    }
  };

  changeAmountValue(): void {
    this.amount_value = Math.round(this.amount_value * 100) / 100;
    localStorage.setItem('amount', this.amount_value.toString());
    if (this.isResult && this._from && this._to) {
      this.exchange();
    }
  }

  public switchCurrencies(): void {
    if (this._from && this._to) {
      let temp: Currency = this._from;
      this._from = this._to;
      this._to = temp;
      if (this.isResult) {
        this.exchange();
      }
    }
  }

  public exchange(): void {
    if (this._from && this._to && this.amount_value) {
      let rateBase = this._to.rate / this._from.rate;
      let result = this.amount_value * rateBase;

      this.resultFrom =
        this.amount_value +
        ' ' +
        (this._from.full_name ? this._from.full_name : this._from.name) +
        ' =';
      this.resultTo =
        result.toFixed(5) + ' ' + (this._to.full_name ? this._to.full_name : this._to.name);
      this.resultInfo =
        '1.00 ' +
        this._from.name +
        ' = ' +
        rateBase.toFixed(6) +
        ' ' +
        this._to.name +
        '\n' +
        '1.00 ' +
        this._to.name +
        ' = ' +
        (1 / rateBase).toFixed(6) +
        ' ' +
        this._from.name;
    }
  }

  onSubmit(): void {
    if (this._from && this._to) {
      this.exchange();
      this.isResult = true;
      var date = new Date(this.service.getLastUpdate());
      this.lastUpdate = date.toLocaleString() + ' UTC';
    }
  }

  ngOnInit(): void {
    this.service.getCurrenciesPromise().then(
      (data) => {
        this.currencies = data;
        this._from = data.find((c) => c.name === 'USD') || data[0];
        this._to = data.find((c) => c.name === 'EUR') || data[1];
        this.isDataAvailable = true;
      },
      (error) => {
        console.error('Failed to load currencies:', error);
        this.failedToLoad = true;
      }
    );

    let localAmount = localStorage.getItem('amount');
    this.amount_value = localAmount ? parseFloat(localAmount) : 1.0;
  }
}
