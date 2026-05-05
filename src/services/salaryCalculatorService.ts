import { SalaryCalculation } from '@/types/user_app';

export interface SalaryCalculationInput {
  salaire_base: number;
  indemnite_logement: number; // percentage
  indemnite_deplacement: number; // percentage
  prime_fonction: number; // percentage
  autre_avantage: number; // fixed amount
  assurance_patronale: number; // percentage
  assurance_salariale: number; // percentage
  fpc_patronale: number; // percentage
  fpc_salariale: number; // percentage
  nombre_enfants: number;
}

export class SalaryCalculatorService {
  /**
   * Calculate family allowance based on number of children
   */
  static calculateAllocationFamiliale(nombreEnfants: number): number {
    if (nombreEnfants === 0) return 0;
    if (nombreEnfants === 1) return 5000;
    if (nombreEnfants === 2) return 10000;
    if (nombreEnfants === 3) return 15000;
    return 15000 + ((nombreEnfants - 3) * 3000);
  }

  /**
   * Calculate all salary components and deductions
   */
  static calculateSalary(input: SalaryCalculationInput): SalaryCalculation {
    const {
      salaire_base,
      indemnite_logement: indemniteLogementPct,
      indemnite_deplacement: indemniteDeplacementPct,
      prime_fonction: primeFonctionPct,
      autre_avantage,
      assurance_patronale: assurancePatronalePct,
      assurance_salariale: assuranceSalarialePct,
      fpc_patronale: fpcPatronalePct,
      fpc_salariale: fpcSalarialePct,
      nombre_enfants
    } = input;

    // Calculate benefits
    const indemnite_logement = salaire_base * (indemniteLogementPct / 100);
    const indemnite_deplacement = salaire_base * (indemniteDeplacementPct / 100);
    const indemnite_fonction = salaire_base * (primeFonctionPct / 100);
    const allocation_familiale = this.calculateAllocationFamiliale(nombre_enfants);
    const autres_avantages = autre_avantage;

    // Calculate gross salary
    const salaire_brut = salaire_base + indemnite_logement + indemnite_deplacement + 
                        indemnite_fonction + allocation_familiale + autres_avantages;

    // Calculate employer contributions
    const mfp_patron = (salaire_brut - indemnite_logement) * (assurancePatronalePct / 100);
    const inss_pa_pension = Math.min(salaire_brut * 0.06, salaire_brut < 450000 ? 27000 : 27000);
    const inss_pa_risque = Math.min(salaire_brut * 0.06, salaire_brut < 80000 ? 2400 : 2400);
    const fpc_patron = salaire_brut * (fpcPatronalePct / 100);

    // Calculate employee deductions
    const mfp_employe = (salaire_brut - indemnite_logement) * (assuranceSalarialePct / 100);
    const inss_employe = Math.min(salaire_brut * 0.04, salaire_brut < 450000 ? 18000 : 18000);
    const fpc_employe = salaire_brut * (fpcSalarialePct / 100);

    // Calculate total employer cost
    const total_charge_salariale = salaire_brut + inss_pa_pension + inss_pa_risque + 
                                  mfp_patron + fpc_patron;

    // Calculate taxable base
    const base_imposable = salaire_brut - indemnite_logement - indemnite_deplacement - 
                          indemnite_fonction - mfp_employe - inss_employe;

    // Calculate income tax (IRE)
    let ire = 0;
    if (base_imposable <= 150000) {
      ire = 0;
    } else if (base_imposable <= 300000) {
      ire = (base_imposable - 150000) * 0.2;
    } else {
      ire = (base_imposable - 300000) * 0.3 + 30000;
    }

    // For now, set autres_retenues to 0 (would come from employee deductions)
    const autres_retenues = 0;

    // Calculate net salary
    const salaire_net = salaire_brut - mfp_employe - inss_employe - ire - 
                       autres_retenues - fpc_employe;

    return {
      salaire_base: Math.round(salaire_base),
      indemnite_logement: Math.round(indemnite_logement),
      indemnite_deplacement: Math.round(indemnite_deplacement),
      indemnite_fonction: Math.round(indemnite_fonction),
      allocation_familiale: allocation_familiale,
      autres_avantages: Math.round(autres_avantages),
      salaire_brut: Math.round(salaire_brut),
      mfp_patron: Math.round(mfp_patron),
      inss_pa_pension: Math.round(inss_pa_pension),
      inss_pa_risque: Math.round(inss_pa_risque),
      mfp_employe: Math.round(mfp_employe),
      inss_employe: Math.round(inss_employe),
      base_fpc: Math.round(salaire_brut),
      fpc_patron: Math.round(fpc_patron),
      fpc_employe: Math.round(fpc_employe),
      total_charge_salariale: Math.round(total_charge_salariale),
      base_imposable: Math.round(base_imposable),
      ire: Math.round(ire),
      autres_retenues: Math.round(autres_retenues),
      salaire_net: Math.round(salaire_net),
    };
  }

  /**
   * Validate salary calculation input
   */
  static validateInput(input: SalaryCalculationInput): string[] {
    const errors: string[] = [];

    if (input.salaire_base <= 0) {
      errors.push('Le salaire de base doit être positif');
    }

    if (input.indemnite_logement < 0 || input.indemnite_logement > 100) {
      errors.push('L\'indemnité de logement doit être entre 0 et 100%');
    }

    if (input.indemnite_deplacement < 0 || input.indemnite_deplacement > 100) {
      errors.push('L\'indemnité de déplacement doit être entre 0 et 100%');
    }

    if (input.prime_fonction < 0 || input.prime_fonction > 100) {
      errors.push('La prime de fonction doit être entre 0 et 100%');
    }

    if (input.autre_avantage < 0) {
      errors.push('Les autres avantages ne peuvent pas être négatifs');
    }

    if (input.nombre_enfants < 0 || input.nombre_enfants > 20) {
      errors.push('Le nombre d\'enfants doit être entre 0 et 20');
    }

    // Validate contribution percentages
    const contributionFields = [
      'assurance_patronale', 'assurance_salariale', 
      'fpc_patronale', 'fpc_salariale'
    ] as const;

    contributionFields.forEach(field => {
      const value = input[field];
      if (value < 0 || value > 100) {
        errors.push(`${field} doit être entre 0 et 100%`);
      }
    });

    return errors;
  }

  /**
   * Get default salary calculation values
   */
  static getDefaultValues(): Partial<SalaryCalculationInput> {
    return {
      indemnite_logement: 0,
      indemnite_deplacement: 0,
      prime_fonction: 0,
      autre_avantage: 0,
      assurance_patronale: 3.5,
      assurance_salariale: 3.5,
      fpc_patronale: 5,
      fpc_salariale: 1,
      nombre_enfants: 0,
    };
  }

  /**
   * Format currency for display
   */
  static formatCurrency(amount: number, currency: string = 'CDF'): string {
    return new Intl.NumberFormat('fr-CD', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Calculate percentage of base salary
   */
  static calculatePercentage(amount: number, base: number): number {
    if (base === 0) return 0;
    return Math.round((amount / base) * 100 * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Get salary breakdown for display
   */
  static getSalaryBreakdown(calculation: SalaryCalculation): Array<{
    category: string;
    items: Array<{
      label: string;
      amount: number;
      percentage?: number;
    }>;
  }> {
    return [
      {
        category: 'Composants du salaire',
        items: [
          { label: 'Salaire de base', amount: calculation.salaire_base },
          { label: 'Indemnité de logement', amount: calculation.indemnite_logement },
          { label: 'Indemnité de déplacement', amount: calculation.indemnite_deplacement },
          { label: 'Prime de fonction', amount: calculation.indemnite_fonction },
          { label: 'Allocation familiale', amount: calculation.allocation_familiale },
          { label: 'Autres avantages', amount: calculation.autres_avantages },
        ]
      },
      {
        category: 'Cotisations patronales',
        items: [
          { label: 'MFP Patron', amount: calculation.mfp_patron },
          { label: 'INSS PA Pension', amount: calculation.inss_pa_pension },
          { label: 'INSS PA Risque', amount: calculation.inss_pa_risque },
          { label: 'FPC Patron', amount: calculation.fpc_patron },
        ]
      },
      {
        category: 'Retenues salariales',
        items: [
          { label: 'MFP Employé', amount: calculation.mfp_employe },
          { label: 'INSS Employé', amount: calculation.inss_employe },
          { label: 'FPC Employé', amount: calculation.fpc_employe },
          { label: 'IRE', amount: calculation.ire },
          { label: 'Autres retenues', amount: calculation.autres_retenues },
        ]
      },
      {
        category: 'Totaux',
        items: [
          { label: 'Salaire brut', amount: calculation.salaire_brut },
          { label: 'Total charge salariale', amount: calculation.total_charge_salariale },
          { label: 'Base imposable', amount: calculation.base_imposable },
          { label: 'Salaire net', amount: calculation.salaire_net },
        ]
      }
    ];
  }
}