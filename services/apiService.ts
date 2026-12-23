import { Question } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STORAGE_KEYS = {
  QUESTIONS: 'ncaa_offline_questions',
  TOKEN: 'ncaa_auth_token',
  USER: 'ncaa_user_data',
};  

export const apiService = {
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  },

  setToken(token: string) {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  },

  clearAuth() {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  async fetchQuestions(
    page = 1,
    limit = 200,
    trade?: string
  ): Promise<Question[]> {
    try {
      let url = `${API_BASE_URL}/questions?page=${page}&limit=${limit}`;
      if (trade) url += `&trade=${encodeURIComponent(trade)}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response not ok');

      const data = await response.json();
      const questionsArray = Array.isArray(data)
        ? data
        : data.questions || [];

      const formatted: Question[] = questionsArray.map((q: any) => ({
        ...q,
        id: q._id || q.id,
      }));

      if (!trade && page === 1) {
        localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(formatted));
      }

      return formatted;
    } catch (error) {
      console.warn('Backend unreachable. Loading from offline cache...', error);
      const cached = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
      if (cached) {
        const questions: Question[] = JSON.parse(cached);
        return trade ? questions.filter((q) => q.trade === trade) : questions;
      }
      return [];
    }
  },

  async fetchCourseCounts(): Promise<Record<string, number>> {
    const response = await fetch(`${API_BASE_URL}/questions/summary`);
    if (!response.ok) throw new Error('Could not load course question counts');
    const data = await response.json();
    return data.counts || {};
  },

  async fetchCourseQuestions(trade: string): Promise<Question[]> {
    const cacheKey = `ncaa_course_questions_${trade}`;
    const cachedValue = localStorage.getItem(cacheKey);
    if (cachedValue) {
      try {
        const cached = JSON.parse(cachedValue);
        if (Date.now() - cached.cachedAt < 60_000 && Array.isArray(cached.questions)) {
          return cached.questions as Question[];
        }
      } catch {
        localStorage.removeItem(cacheKey);
      }
    }

    try {
      const firstResponse = await fetch(
        `${API_BASE_URL}/questions?page=1&limit=500&trade=${encodeURIComponent(trade)}`
      );
      if (!firstResponse.ok) throw new Error('Could not retrieve course questions');
      const firstData = await firstResponse.json();
      const format = (items: any[]): Question[] =>
        items.map((question: any) => ({ ...question, id: question._id || question.id }));
      const firstPage = format(firstData.questions || []);
      const totalPages = Math.max(1, Number(firstData.pages) || 1);
      const remainingPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, async (_, index) => {
          const page = index + 2;
          const response = await fetch(
            `${API_BASE_URL}/questions?page=${page}&limit=500&trade=${encodeURIComponent(trade)}`
          );
          if (!response.ok) throw new Error(`Could not retrieve course question page ${page}`);
          const data = await response.json();
          return format(data.questions || []);
        })
      );
      const questions = [firstPage, ...remainingPages].flat();
      localStorage.setItem(cacheKey, JSON.stringify({ cachedAt: Date.now(), questions }));
      return questions;
    } catch (error) {
      console.warn(`Could not load questions for ${trade}; checking the course cache.`, error);
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        return (Array.isArray(parsed) ? parsed : parsed.questions) as Question[];
      }
      throw error;
    }
  },

  async fetchAllQuestions(): Promise<Question[]> {
    const firstResponse = await fetch(`${API_BASE_URL}/questions?page=1&limit=500`);
    if (!firstResponse.ok) throw new Error('Could not retrieve the question registry');
    const firstData = await firstResponse.json();
    const format = (items: any[]): Question[] =>
      items.map((question: any) => ({ ...question, id: question._id || question.id }));
    const firstPage = format(firstData.questions || []);
    const totalPages = Math.max(1, Number(firstData.pages) || 1);
    const remainingPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, async (_, index) => {
        const page = index + 2;
        const response = await fetch(`${API_BASE_URL}/questions?page=${page}&limit=500`);
        if (!response.ok) throw new Error(`Could not retrieve question registry page ${page}`);
        const data = await response.json();
        return format(data.questions || []);
      })
    );
    return [firstPage, ...remainingPages].flat();
  },

  async login(credentials: { email: string; password: string }) {
    const response = await fetch(`${API_BASE_URL}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'Login failed');
    }
    const data = await response.json();
    this.setToken(data.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data));
    return data;
  },

  async register(userData: {
    name: string;
    email: string;
    password: string;
  }) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'Registration failed');
    }
    const data = await response.json();
    this.setToken(data.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data));
    return data;
  },


  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);
    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}/users/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('The reset request timed out. Please try again shortly. If this continues, contact support.');
      }
      throw new Error('Could not reach the password reset service. Check your connection and try again.');
    } finally {
      window.clearTimeout(timeoutId);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Could not request password reset.');
    return data;
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/users/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Could not reset password.');
    return data;
  },

  async updateStats(quizData: {
    trade: string;
    score: number;
    total: number;
  }) {
    const token = this.getToken();
    if (!token) return null;
    try {
      const response = await fetch(`${API_BASE_URL}/users/stats`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(quizData),
      });
      if (!response.ok) return null;
      return await response.json();
    } catch {
      console.warn('Could not sync stats to cloud.');
      return null;
    }
  },

  async saveQuestion(question: Omit<Question, 'id'>): Promise<Question> {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/questions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(question),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to save question');
    }
    const data = await response.json();
    localStorage.removeItem(`ncaa_course_questions_${question.trade}`);
    return { ...data, id: data._id };
  },

  async deleteQuestion(id: string): Promise<void> {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/questions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to delete question');
    }
    Object.keys(localStorage)
      .filter(key => key.startsWith('ncaa_course_questions_'))
      .forEach(key => localStorage.removeItem(key));
  },
};