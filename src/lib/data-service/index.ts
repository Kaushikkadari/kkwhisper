import { isLiveMode } from '../supabase';
import { mockService } from './mock-service';
import { supabaseService } from './supabase-service';

export const dataService = isLiveMode ? supabaseService : mockService;
export * from './types';
