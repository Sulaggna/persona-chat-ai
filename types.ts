
export enum PersonaType {
  RISHI = 'Rishi',
  WOMAN = 'Woman',
  TEACHER = 'Teacher',
  GEN_Z = 'Gen Z Boy',
}

export interface Persona {
  name: PersonaType;
  avatar: string;
  color: string;
  systemInstruction: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
  persona?: Persona;
}

