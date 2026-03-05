import { create } from 'zustand';
import { Project, KnowledgeBasePrice } from '../types';
import { ALL_PRICES } from '../data/prices';
import { supabase } from '../lib/supabase';

interface AppState {
  projects: Project[];
  customPrices: KnowledgeBasePrice[];
  isLoading: boolean;
  currentUser: any | null; // User profile
  
  // Actions
  fetchCurrentUser: () => Promise<void>;
  signOut: () => Promise<void>;
  
  fetchProjects: () => Promise<void>;
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'files' | 'images'>) => Promise<void>;
  updateProject: (id: string, project: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  getProject: (id: string) => Project | undefined;
  
  fetchPrices: () => Promise<void>;
  updatePrice: (id: string, newPrice: number, baseItem?: KnowledgeBasePrice) => Promise<void>;
  addPrice: (price: Omit<KnowledgeBasePrice, 'id'>) => Promise<void>;
  getPrices: () => KnowledgeBasePrice[];
}

// Helper to map DB fields (snake_case) to Frontend fields (camelCase)
const mapProjectFromDB = (dbProject: any): Project => ({
  id: dbProject.id,
  name: dbProject.name,
  province: dbProject.province,
  city: dbProject.city,
  capacity: Number(dbProject.capacity),
  installationType: dbProject.installation_type,
  status: dbProject.status,
  businessModel: dbProject.business_model,
  electricityMode: dbProject.electricity_mode,
  selfUseRatio: Number(dbProject.self_use_ratio),
  electricityDiscount: dbProject.electricity_discount ? Number(dbProject.electricity_discount) : undefined,
  
  equipment: dbProject.equipment || undefined,
  costRevenue: dbProject.cost_revenue || undefined,
  images: dbProject.images || [],
  files: dbProject.files || [],
  
  createdAt: dbProject.created_at,
  updatedAt: dbProject.updated_at,
});

const mapProjectToDB = (project: Partial<Project>) => {
  const dbObj: any = {};
  if (project.name !== undefined) dbObj.name = project.name;
  if (project.province !== undefined) dbObj.province = project.province;
  if (project.city !== undefined) dbObj.city = project.city;
  if (project.capacity !== undefined) dbObj.capacity = project.capacity;
  if (project.installationType !== undefined) dbObj.installation_type = project.installationType;
  if (project.status !== undefined) dbObj.status = project.status;
  if (project.businessModel !== undefined) dbObj.business_model = project.businessModel;
  if (project.electricityMode !== undefined) dbObj.electricity_mode = project.electricityMode;
  if (project.selfUseRatio !== undefined) dbObj.self_use_ratio = project.selfUseRatio;
  if (project.electricityDiscount !== undefined) dbObj.electricity_discount = project.electricityDiscount;
  
  if (project.equipment !== undefined) dbObj.equipment = project.equipment;
  if (project.costRevenue !== undefined) dbObj.cost_revenue = project.costRevenue;
  if (project.images !== undefined) dbObj.images = project.images;
  if (project.files !== undefined) dbObj.files = project.files;
  
  return dbObj;
};

export const useStore = create<AppState>((set, get) => ({
  projects: [],
  customPrices: [],
  isLoading: false,
  currentUser: null,

  fetchCurrentUser: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();
          set({ currentUser: profile });
      } else {
          set({ currentUser: null });
      }
  },

  signOut: async () => {
      await supabase.auth.signOut();
      set({ currentUser: null, projects: [], customPrices: [] });
  },

  fetchProjects: async () => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (error) {
      console.error('Error fetching projects:', error);
      set({ isLoading: false });
      return;
    }
    
    const projects = data.map(mapProjectFromDB);
    set({ projects, isLoading: false });
  },

  addProject: async (projectData) => {
    // Get company_id from current user profile first (though RLS handles it, insert needs it explicitly if not using default)
    // Actually, our RLS check (company_id = get_my_company_id()) allows insert, but we still need to provide the value in the insert statement?
    // Or we can let a Trigger handle it?
    // For simplicity, let's fetch user's company_id first.
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    // In a real app, we should store user profile in state too.
    const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).single();
    if (!profile) return;

    const dbData = mapProjectToDB(projectData);
    dbData.company_id = profile.company_id;
    dbData.user_id = user.id;

    const { data, error } = await supabase
      .from('projects')
      .insert(dbData)
      .select()
      .single();

    if (error) {
      console.error('Error adding project:', error);
      alert('添加项目失败: ' + error.message);
      return;
    }

    const newProject = mapProjectFromDB(data);
    set((state) => ({
      projects: [newProject, ...state.projects],
    }));
  },

  updateProject: async (id, projectData) => {
    const dbData = mapProjectToDB(projectData);
    dbData.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('projects')
      .update(dbData)
      .eq('id', id);

    if (error) {
      console.error('Error updating project:', error);
      alert('更新项目失败');
      return;
    }

    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...projectData, updatedAt: new Date().toISOString() } : p
      ),
    }));
  },

  deleteProject: async (id) => {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting project:', error);
      alert('删除项目失败');
      return;
    }

    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    }));
  },

  getProject: (id) => get().projects.find((p) => p.id === id),

  fetchPrices: async () => {
    const { data, error } = await supabase.from('custom_prices').select('*');
    if (error) {
        console.error('Error fetching prices:', error);
        return;
    }
    // Map DB fields to KnowledgeBasePrice
    const prices: KnowledgeBasePrice[] = data.map((p: any) => ({
        // We only store "overrides" in DB.
        // Let's use a composite ID or just rely on the fact that DB stores the full object.
        id: p.id, // DB UUID
        brand: p.brand,
        power: Number(p.power),
        pricePerWatt: Number(p.price_per_watt),
        category: p.category as any,
        installationType: p.installation_type as any
    }));
    set({ customPrices: prices });
  },

  addPrice: async (priceData) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).single();
    if (!profile) return;

    const { data, error } = await supabase
      .from('custom_prices')
      .insert({
        company_id: profile.company_id,
        brand: priceData.brand,
        power: priceData.power,
        price_per_watt: priceData.pricePerWatt,
        category: priceData.category,
        installation_type: priceData.installationType
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      throw error;
    }

    const newPrice: KnowledgeBasePrice = {
      id: data.id,
      brand: data.brand,
      power: Number(data.power),
      pricePerWatt: Number(data.price_per_watt),
      category: data.category,
      installationType: data.installation_type
    };

    set(state => ({
      customPrices: [...state.customPrices, newPrice]
    }));
  },

  updatePrice: async (id, newPrice, baseItem) => {
    // If it's already a custom price (UUID), update it.
    // If it's a default price (string ID), insert a new custom price.
    
    // Check if ID is UUID-like (simple check)
    const isCustom = id.length > 10 && id.includes('-'); 
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).single();
    if (!profile) return;

    if (isCustom) {
        const { error } = await supabase
            .from('custom_prices')
            .update({ price_per_watt: newPrice })
            .eq('id', id);
            
        if (error) {
            console.error(error);
            return;
        }
        
        set(state => ({
            customPrices: state.customPrices.map(p => p.id === id ? { ...p, pricePerWatt: newPrice } : p)
        }));
    } else if (baseItem) {
        // Insert new override
        const { data, error } = await supabase
            .from('custom_prices')
            .insert({
                company_id: profile.company_id,
                brand: baseItem.brand,
                power: baseItem.power,
                price_per_watt: newPrice,
                category: baseItem.category,
                installation_type: baseItem.installationType
            })
            .select()
            .single();
            
        if (error) {
            console.error(error);
            return;
        }
        
        const newCustomPrice: KnowledgeBasePrice = {
            id: data.id,
            brand: data.brand,
            power: Number(data.power),
            pricePerWatt: Number(data.price_per_watt),
            category: data.category as any,
            installationType: data.installation_type as any
        };
        
        set(state => ({
            customPrices: [...state.customPrices, newCustomPrice]
        }));
    }
  },

  getPrices: () => {
      const state = get();
      const customPrices = state.customPrices;
      
      // Strategy: 
      // 1. Start with ALL_PRICES (defaults)
      // 2. If a custom price matches (brand + power + category), override it?
      //    But wait, user might have created a new custom price that doesn't match any default.
      //    And 'id' in customPrices is UUID, in ALL_PRICES is '1','2'.
      
      // Simpler Strategy for this MVP:
      // Show ALL_PRICES.
      // IF there is a custom price that looks like it's meant to replace a default one (same brand/power), we should use it.
      // BUT distinguishing "replace" vs "add new" is hard without a reference ID.
      
      // REVISED STRATEGY for 'updatePrice':
      // When user edits a default price, we insert a record into DB.
      // In UI, we need to know which default price has been "shadowed".
      // Let's match by (brand + power + category).
      
      const merged = [...ALL_PRICES].map(defaultItem => {
          const override = customPrices.find(c => 
              c.brand === defaultItem.brand && 
              c.power === defaultItem.power && 
              c.category === defaultItem.category
          );
          if (override) {
              return { ...defaultItem, pricePerWatt: override.pricePerWatt, id: override.id }; // Use override price and UUID
          }
          return defaultItem;
      });
      
      return merged;
  }
}));
