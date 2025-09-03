import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Currency } from '../currency.model';

@Component({
  selector: 'app-currency-selector',
  templateUrl: './currency-selector.component.html',
  styleUrls: ['./currency-selector.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class CurrencySelectorComponent implements OnInit {
  @Input() currencies: Currency[] = [];
  @Input() selectedCurrency: Currency | null = null;
  @Output() currencySelected = new EventEmitter<Currency>();

  filteredCurrencies: Currency[] = [];
  searchTerm: string = '';
  isDropdownOpen: boolean = false;

  ngOnInit(): void {
    this.filteredCurrencies = this.currencies;
  }

  selectCurrency(currency: Currency): void {
    this.selectedCurrency = currency;
    this.currencySelected.emit(currency);
    this.isDropdownOpen = false;
  }

  filterCurrencies(): void {
    const searchTermLower = this.searchTerm.toLowerCase();
    this.filteredCurrencies = this.currencies.filter(
      (currency) =>
        (currency.name?.toLowerCase() || '').includes(searchTermLower) ||
        (currency.full_name?.toLowerCase() || '').includes(searchTermLower)
    );
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }
}
