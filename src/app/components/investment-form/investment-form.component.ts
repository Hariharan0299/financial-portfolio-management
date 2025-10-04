import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { PortfolioService } from '../../services/portfolio.service';
import { AssetType } from '../../models/portfolio.models';

@Component({
  selector: 'app-investment-form',
  templateUrl: './investment-form.component.html',
  styleUrls: ['./investment-form.component.css']
})
export class InvestmentFormComponent {
  investmentForm!: FormGroup; // Fixed: Will be initialized in constructor
  assetTypes = Object.values(AssetType);
  showReview = false;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private portfolioService: PortfolioService,
    private router: Router
  ) {
    this.createForm(); // Fixed: Initialize form in constructor
  }

  private createForm(): void {
    this.investmentForm = this.fb.group({
      assetType: ['', Validators.required],
      assetName: ['', [Validators.required, Validators.minLength(2)]],
      symbol: [''],
      quantity: ['', [Validators.required, Validators.min(0.001)]],
      purchasePrice: ['', [Validators.required, Validators.min(0.01)]],
      purchaseDate: ['', [Validators.required, this.dateValidator]]
    });

    // Add conditional validation for symbol based on asset type
    this.investmentForm.get('assetType')?.valueChanges.subscribe(type => {
      const symbolControl = this.investmentForm.get('symbol');
      if (type === AssetType.STOCK || type === AssetType.CRYPTO) {
        symbolControl?.setValidators([Validators.required]);
      } else {
        symbolControl?.clearValidators();
      }
      symbolControl?.updateValueAndValidity();
    });
  }

  private dateValidator(control: AbstractControl): { [key: string]: any } | null {
    if (!control.value) return null;
    
    const inputDate = new Date(control.value);
    const today = new Date();
    
    if (inputDate > today) {
      return { futureDate: true };
    }
    
    return null;
  }

  onSubmit(): void {
    if (this.investmentForm.valid) {
      this.showReview = true;
    } else {
      this.markFormGroupTouched();
    }
  }

  onConfirm(): void {
    if (this.investmentForm.valid) {
      this.isSubmitting = true;
      
      const formData = {
        ...this.investmentForm.value,
        purchaseDate: new Date(this.investmentForm.value.purchaseDate)
      };

      this.portfolioService.addInvestment(formData).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          console.error('Error adding investment:', error);
          this.isSubmitting = false;
        }
      });
    }
  }

  onEdit(): void {
    this.showReview = false;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.investmentForm.controls).forEach(key => {
      const control = this.investmentForm.get(key);
      control?.markAsTouched();
    });
  }

  get assetType() { return this.investmentForm.get('assetType'); }
  get assetName() { return this.investmentForm.get('assetName'); }
  get symbol() { return this.investmentForm.get('symbol'); }
  get quantity() { return this.investmentForm.get('quantity'); }
  get purchasePrice() { return this.investmentForm.get('purchasePrice'); }
  get purchaseDate() { return this.investmentForm.get('purchaseDate'); }
} 