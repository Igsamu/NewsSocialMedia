export interface Usuario{
    id: number;
    nombre: string;
    nick: string;
    correo: string;
    fecha_nacimiento: string;
    rol: 'user' | 'admin';
}