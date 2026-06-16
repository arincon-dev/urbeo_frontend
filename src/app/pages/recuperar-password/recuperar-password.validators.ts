import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validador de formulario a nivel de grupo para comparar dos controles de password.
export function passwordsCoincidenValidator(
  nuevaPasswordControlName: string,
  repetirPasswordControlName: string
): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const nuevaPassword = formGroup.get(nuevaPasswordControlName)?.value;
    const repetirPassword = formGroup.get(repetirPasswordControlName)?.value;

    // Si alguno aún no se ha rellenado, dejamos que actúen primero los "required".
    if (!nuevaPassword || !repetirPassword) {
      return null;
    }

    // Error de grupo que luego se usa en la vista para mostrar mensaje de no coincidencia.
    return nuevaPassword === repetirPassword ? null : { passwordsNoCoinciden: true };
  };
}
