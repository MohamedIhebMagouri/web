// Méthodes de validation pour csv-section.component.ts
import * as XLSX from 'xlsx';

export interface ValidationResult {
  isValid: boolean;
  errorMessage: string;
}

export async function validateFileStructure(file: File, title: string): Promise<ValidationResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        if (file.name.toLowerCase().endsWith('.csv')) {
          const content = e.target?.result as string;
          const result = validateCsvStructure(content, title);
          resolve(result);
        } else if (file.name.toLowerCase().endsWith('.xlsx')) {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const result = validateXlsxStructure(arrayBuffer, title);
          resolve(result);
        } else {
          resolve({
            isValid: false, 
            errorMessage: 'Le fichier doit être au format CSV ou XLSX.'
          });
        }
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Erreur lors de la lecture du fichier'));
    
    if (file.name.toLowerCase().endsWith('.csv')) {
      reader.readAsText(file);
    } else if (file.name.toLowerCase().endsWith('.xlsx')) {
      reader.readAsArrayBuffer(file);
    }
  });
}

export function validateCsvStructure(csvContent: string, title: string): ValidationResult {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) {
    return {
      isValid: false,
      errorMessage: 'Le fichier doit contenir au moins un en-tête et une ligne de données.'
    };
  }
  
  const headers = lines[0].toLowerCase().split(',').map(h => h.trim().replace(/"/g, ''));
  
  // Vérification des colonnes selon le type de fichier
  if (title === 'Participants') {
    const hasId = headers.some(header => header.includes('id'));
    const hasName = headers.some(header => header.includes('name') || header.includes('nom'));
    
    if (!hasId || !hasName) {
      return {
        isValid: false,
        errorMessage: 'Le fichier participants doit contenir les colonnes "id" et "name".'
      };
    }
  } else if (title === 'Présences') {
    const hasId = headers.some(header => header.includes('id'));
    const hasName = headers.some(header => header.includes('name') || header.includes('nom'));
    const hasPresence = headers.some(header => header.includes('presence') || header.includes('présence'));
    
    if (!hasId || !hasName || !hasPresence) {
      return {
        isValid: false,
        errorMessage: 'Le fichier présences doit contenir les colonnes "id", "name" et "presence".'
      };
    }
    
    // Validation des valeurs de présence (A, J, AJ)
    const presenceColumnIndex = headers.findIndex(header => 
      header.includes('presence') || header.includes('présence')
    );
    
    if (presenceColumnIndex !== -1) {
      const validPresenceValues = ['A', 'P', 'AJ', 'a', 'p', 'aj'];
      for (let i = 1; i < lines.length; i++) {
        const columns = lines[i].split(',').map(c => c.trim().replace(/"/g, ''));
        if (columns[presenceColumnIndex] && 
            !validPresenceValues.includes(columns[presenceColumnIndex])) {
          return {
            isValid: false,
            errorMessage: `Valeur invalide "${columns[presenceColumnIndex]}" dans la colonne présence. Les valeurs autorisées sont : A, P, AJ.`
          };
        }
      }
    }
  }
  
  return {isValid: true, errorMessage: ''};
}

export function validateXlsxStructure(arrayBuffer: ArrayBuffer, title: string): ValidationResult {
  try {
    // Lire le fichier XLSX
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    
    // Vérifier qu'il y a au moins une feuille
    if (workbook.SheetNames.length === 0) {
      return {
        isValid: false,
        errorMessage: 'Le fichier XLSX ne contient aucune feuille de calcul.'
      };
    }
    
    // Prendre la première feuille
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    
    // Convertir en JSON pour analyser les données
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    // Vérifier qu'il y a des données
    if (!jsonData || jsonData.length < 2) {
      return {
        isValid: false,
        errorMessage: 'Le fichier doit contenir au moins un en-tête et une ligne de données.'
      };
    }
    
    // Obtenir les en-têtes (première ligne)
    const headers = (jsonData[0] as string[]).map(h => (h || '').toString().toLowerCase().trim());
    
    // Vérification des colonnes selon le type de fichier
    if (title === 'Participants') {
      const hasId = headers.some(header => header.includes('id'));
      const hasName = headers.some(header => header.includes('name') || header.includes('nom'));
      
      if (!hasId || !hasName) {
        return {
          isValid: false,
          errorMessage: 'Le fichier participants doit contenir les colonnes "id" et "name".'
        };
      }
    } else if (title === 'Présences') {
      const hasId = headers.some(header => header.includes('id'));
      const hasName = headers.some(header => header.includes('name') || header.includes('nom'));
      const hasPresence = headers.some(header => header.includes('presence') || header.includes('présence'));
      
      if (!hasId || !hasName || !hasPresence) {
        return {
          isValid: false,
          errorMessage: 'Le fichier présences doit contenir les colonnes "id", "name" et "presence".'
        };
      }
      
      // Validation des valeurs de présence (A, J, AJ)
      const presenceColumnIndex = headers.findIndex(header => 
        header.includes('presence') || header.includes('présence')
      );
      
      if (presenceColumnIndex !== -1) {
        const validPresenceValues = ['A', 'P', 'AJ', 'a', 'p', 'aj'];
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i] as any[];
          const presenceValue = row[presenceColumnIndex];
          if (presenceValue !== undefined && presenceValue !== null && presenceValue !== '' &&
              !validPresenceValues.includes(presenceValue.toString())) {
            return {
              isValid: false,
              errorMessage: `Valeur invalide "${presenceValue}" dans la colonne présence. Les valeurs autorisées sont : A, P, AJ.`
            };
          }
        }
      }
    }
    
    return {isValid: true, errorMessage: ''};
  } catch (error) {
    return {
      isValid: false,
      errorMessage: 'Erreur lors de la lecture du fichier XLSX. Le fichier pourrait être corrompu.'
    };
  }
}
