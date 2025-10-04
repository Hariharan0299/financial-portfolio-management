import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'percentage'
})
export class PercentagePipe implements PipeTransform {
  transform(value: number, decimals: number = 2): string {
    if (value == null) return '';
    
    return `${value.toFixed(decimals)}%`;
  }
}