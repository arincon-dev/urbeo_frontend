import {Component, Input, Output, EventEmitter} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-confirmar-modal', 
    templateUrl: 'confirmar-modal.html', 
    styleUrls: ['./confirmar-modal.css']
})

export class ConfirmarModal {
    @Input() titulo: string = '';
    @Input() mensaje: string = '';
    @Input() textoConfirmar: string = 'Aceptar';
    @Input() esAlerta: boolean = false;

    @Output() alResponder = new EventEmitter<boolean>();

    responder(confirmado: boolean) {
        this.alResponder.emit(confirmado);
    }
    
}
