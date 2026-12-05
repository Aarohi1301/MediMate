export type Gender = 'male' | 'female';
export type Bp = 'normal' | 'high';
export type Sugar = 'normal' | 'high';
export type Exercise = '0' | '1-3' | '4+';
export type Diet = 'home' | 'mixed' | 'junk';

export interface RiskInput {
  name: string;
  age: number;
  gender: Gender;
  bp: Bp;
  sugar: Sugar;
  smoking: boolean;
  sleepHours: number;
  exercise: Exercise;
  diet: Diet;
  city: string;
}

export interface RiskFactor {
  label: string;
  points: number;
}

export interface RiskResult {
  score: number;
  level: 'Low' | 'Medium' | 'High';
  reasons: RiskFactor[];
  recommendations: string[];
}

export function levelForScore(score: number): RiskResult['level'] {
  if (score > 70) return 'High';
  if (score > 40) return 'Medium';
  return 'Low';
}

export function calculateRisk(input: RiskInput): RiskResult {
  const reasons: RiskFactor[] = [];

  if (input.bp === 'high') reasons.push({ label: 'High blood pressure', points: 20 });
  if (input.sugar === 'high') reasons.push({ label: 'High blood sugar', points: 15 });
  if (input.smoking) reasons.push({ label: 'Smoking', points: 15 });
  if (input.sleepHours < 6) reasons.push({ label: 'Less than 6 hours of sleep', points: 12 });
  if (input.exercise === '0') reasons.push({ label: 'No exercise per week', points: 10 });
  if (input.age > 50) reasons.push({ label: 'Age above 50', points: 10 });
  if (input.diet === 'junk') reasons.push({ label: 'Junk food diet', points: 8 });

  const score = Math.min(100, 10 + reasons.reduce((sum, r) => sum + r.points, 0));

  const recs: string[] = [];
  if (input.bp === 'high') {
    recs.push('Cut down on salt and monitor your blood pressure daily. A low-sodium diet can bring it down within weeks.');
  }
  if (input.sugar === 'high') {
    recs.push('Swap sugary drinks and sweets for whole fruits, and get a fasting glucose test to track your levels.');
  }
  if (input.smoking) {
    recs.push('Set a quit date for smoking this week. Even cutting in half lowers heart risk sharply within a year.');
  }
  if (input.sleepHours < 6) {
    recs.push('Aim for 7-8 hours of sleep by going to bed 30 minutes earlier each night. Poor sleep raises both BP and sugar risk.');
  }
  if (input.exercise === '0') {
    recs.push('Start with a 20-minute brisk walk, 5 days a week. Moving from zero to light activity is the single biggest win.');
  }
  if (input.exercise === '1-3') {
    recs.push('Add one more workout session per week to reach 4+ — consistency matters more than intensity.');
  }
  if (input.diet === 'junk') {
    recs.push('Cook at least 5 home meals a week. Home food cuts processed salt, sugar and fat in one step.');
  }
  if (input.age > 50) {
    recs.push('Get an annual health screening (BP, blood sugar, cholesterol) — early detection is your best protection.');
  }
  while (recs.length < 3) {
    recs.push('Track your weight, BP and sleep weekly in a simple journal so small changes stay visible.');
  }

  return {
    score,
    level: levelForScore(score),
    reasons: reasons.sort((a, b) => b.points - a.points).slice(0, 3),
    recommendations: recs.slice(0, 3),
  };
}
