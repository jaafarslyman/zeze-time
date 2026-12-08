export type Person = 'jaafar' | 'alaa';

export const PERSON_KEY = 'alar.person.v1';

export const PEOPLE: Record<Person, { name: string; tagline: string; emoji: string }> = {
  alaa: { name: 'Alaa', tagline: 'for my girl', emoji: '🌷' },
  jaafar: { name: 'Jaafar', tagline: 'for me', emoji: '🌿' },
};

export function readPerson(): Person | null {
  try {
    const value = window.localStorage.getItem(PERSON_KEY);
    return value === 'jaafar' || value === 'alaa' ? value : null;
  } catch {
    return null;
  }
}

export function savePerson(person: Person) {
  try {
    window.localStorage.setItem(PERSON_KEY, person);
  } catch {
    // Storage can be unavailable in private browsing; the choice still lives in memory.
  }
  applyPerson(person);
}

export function applyPerson(person: Person) {
  document.documentElement.dataset.person = person;
  document.documentElement.style.colorScheme = person === 'jaafar' ? 'dark' : 'light';
}
