import { Pipe, PipeTransform } from '@angular/core';

/** RF6 - Presenta los dias de atraso en lenguaje natural. */
@Pipe({ name: 'diasAtraso', standalone: true })
export class DiasAtrasoPipe implements PipeTransform {
  transform(dias: number | null | undefined): string {
    if (dias == null || dias <= 0) {
      return 'Al dia';
    }
    return dias === 1 ? '1 dia de atraso' : `${dias} dias de atraso`;
  }
}
