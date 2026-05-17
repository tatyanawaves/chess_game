export type PlayerProfile = {
  name: string;
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  winStreak: number;
  bestWinStreak: number;
  rating: number;
};

export type GameRecord = {
  id: string;
  date: string;
  opponent: string;
  result: 'win' | 'loss' | 'draw';
  moves: number;
  duration: number;
  playerColor: 'white' | 'black';
};

const PROFILE_KEY = 'checkers-profile';
const HISTORY_KEY = 'checkers-history';
const GAME_STATE_KEY = 'checkers-game-state';

function generateId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return Date.now().toString();
  }
}

function getDefaultProfile(): PlayerProfile {
  return {
    name: '',
    gamesPlayed: 0,
    gamesWon: 0,
    gamesLost: 0,
    winStreak: 0,
    bestWinStreak: 0,
    rating: 1000,
  };
}

export function getProfile(): PlayerProfile {
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    if (data) {
      return JSON.parse(data) as PlayerProfile;
    }
  } catch {
    // ignore parse errors
  }
  return getDefaultProfile();
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function getGameHistory(): GameRecord[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    if (data) {
      return JSON.parse(data) as GameRecord[];
    }
  } catch {
    // ignore parse errors
  }
  return [];
}

export function addGameRecord(record: Omit<GameRecord, 'id' | 'date'>): void {
  try {
    const history = getGameHistory();
    const newRecord: GameRecord = {
      ...record,
      id: generateId(),
      date: new Date().toISOString(),
    };
    history.push(newRecord);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // ignore storage errors
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore storage errors
  }
}

export function saveGameState(state: any): void {
  try {
    localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function loadGameState(): any | null {
  try {
    const data = localStorage.getItem(GAME_STATE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(GAME_STATE_KEY);
  } catch {
    // ignore storage errors
  }
}
