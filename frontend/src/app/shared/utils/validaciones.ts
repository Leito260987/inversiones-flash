import { AbstractControl, FormGroup } from '@angular/forms';

/**
 * Traduce los errores de Angular Forms a mensajes en espanol.
 * Los textos coinciden con los de Bean Validation del backend, para que el
 * usuario lea lo mismo valide quien valide (RNF5).
 */
export function mensajeDeError(control: AbstractControl | null, etiqueta = 'Este campo'): string {
  if (!control?.errors) {
    return '';
  }
  const e = control.errors;

  if (e['required'])  return `${etiqueta} es obligatorio.`;
  if (e['email'])     return 'El correo electronico no tiene un formato valido.';
  if (e['minlength']) return `${etiqueta} debe tener al menos ${e['minlength'].requiredLength} caracteres.`;
  if (e['maxlength']) return `${etiqueta} admite maximo ${e['maxlength'].requiredLength} caracteres.`;
  if (e['min'])       return `${etiqueta} debe ser mayor o igual a ${e['min'].min}.`;
  if (e['max'])       return `${etiqueta} debe ser menor o igual a ${e['max'].max}.`;
  if (e['pattern'])   return mensajeDePatron(etiqueta, e['pattern'].requiredPattern);
  if (e['montoExcedeGarantia']) return 'El monto del prestamo no puede superar el valor de la garantia.';
  if (e['fechaFutura'])         return 'La fecha no puede ser posterior al dia de hoy.';

  return `${etiqueta} no es valido.`;
}

function mensajeDePatron(etiqueta: string, patron: string): string {
  if (patron.includes('\\d{8}'))  return 'El DNI debe tener exactamente 8 digitos.';
  if (patron.includes('\\d{9}'))  return 'El telefono debe tener exactamente 9 digitos.';
  if (patron.includes('a-zA-Z0-9._-')) {
    return 'Admite letras, numeros, punto, guion y guion bajo (4 a 50 caracteres).';
  }
  return `${etiqueta} tiene un formato no valido.`;
}

/** Marca todos los controles como tocados para revelar los errores al enviar. */
export function marcarTodoComoTocado(formulario: FormGroup): void {
  Object.values(formulario.controls).forEach(control => {
    control.markAsTouched();
    if (control instanceof FormGroup) {
      marcarTodoComoTocado(control);
    }
  });
}

/** Clase de Bootstrap para pintar el borde del campo segun su validez. */
export function claseValidacion(control: AbstractControl | null, enviado = false): string {
  if (!control || (!control.touched && !enviado)) {
    return '';
  }
  return control.invalid ? 'is-invalid' : 'is-valid';
}
