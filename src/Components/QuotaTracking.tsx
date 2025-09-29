import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

// Interfaces TypeScript pour les types de données
interface Quota {
  enqueteId: number;
  variableQuota: string;
  libelleReponse: string;
  objectifMinimum: number;
  objectifMaximum: number;
  completes: number;
  restant: number;
  autoriserDepassement: boolean;
}

interface GroupedQuotas {
  [key: string]: Quota[];
}

interface QuotaStatus {
  percentage: number;
  color: string;
  status: string;
  isCompleted: boolean;
}

const QuotaTracking: React.FC = () => {
  const { surveyId } = useParams<{ surveyId: string }>();
  const [quotas, setQuotas] = useState<Quota[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [groupedQuotas, setGroupedQuotas] = useState<GroupedQuotas>({});

  // Fonction pour calculer le pourcentage de complétion
  const calculateCompletionRate = (quota: Quota): number => {
    const target = quota.objectifMaximum || quota.objectifMinimum;
    if (!target || target === 0) return 0;
    return Math.min(100, (quota.completes / target) * 100);
  };

  // Fonction pour déterminer la couleur et le statut
  const getQuotaStatus = (quota: Quota): QuotaStatus => {
    const percentage = calculateCompletionRate(quota);
    const isCompleted = percentage >= 100;
    
    let color = '';
    let status = '';

    if (isCompleted) {
      color = 'bg-gray-400';
      status = 'Complété';
    } else if (percentage >= 70) {
      color = 'bg-green-500';
      status = 'Bien avancé';
    } else if (percentage >= 50) {
      color = 'bg-yellow-500';
      status = 'En cours';
    } else {
      color = 'bg-red-500';
      status = 'À renforcer';
    }

    return { percentage, color, status, isCompleted };
  };

  // Fonction pour déterminer la couleur du badge de statut
  const getStatusBadgeColor = (status: string, isCompleted: boolean): string => {
    if (isCompleted) return 'bg-gray-100 text-gray-800';
    if (status === 'Bien avancé') return 'bg-green-100 text-green-800';
    if (status === 'En cours') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  // Grouper les quotas par variable
  const groupQuotasByVariable = (quotasData: Quota[]): GroupedQuotas => {
    const grouped: GroupedQuotas = {};
    quotasData.forEach(quota => {
      if (!grouped[quota.variableQuota]) {
        grouped[quota.variableQuota] = [];
      }
      grouped[quota.variableQuota].push(quota);
    });
    return grouped;
  };

  // Récupérer les quotas depuis l'API
  useEffect(() => {
    const fetchQuotas = async (): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        
        if (!surveyId) {
          throw new Error('ID de l\'enquête non spécifié');
        }

        const response = await fetch(`http://localhost:8072/api/quotas/survey/${surveyId}`);
        
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        
        const data: Quota[] = await response.json();
        setQuotas(data);
        setGroupedQuotas(groupQuotasByVariable(data));
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Une erreur inconnue est survenue';
        setError(errorMessage);
        console.error('Erreur lors du chargement des quotas:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotas();
  }, [surveyId]);

  // Composant de chargement
  const LoadingSpinner: React.FC = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Chargement des quotas...</p>
      </div>
    </div>
  );

  // Composant d'erreur
  const ErrorDisplay: React.FC = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h2 className="text-xl font-bold text-red-600 mb-2">Erreur de chargement</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          Réessayer
        </button>
      </div>
    </div>
  );

  // Composant de statistiques globales
  const GlobalStats: React.FC<{ quotas: Quota[] }> = ({ quotas }) => {
    const totalQuotas = quotas.length;
    const completedQuotas = quotas.filter(quota => 
      calculateCompletionRate(quota) >= 100
    ).length;
    const completionRate = totalQuotas > 0 ? (completedQuotas / totalQuotas) * 100 : 0;

    return (
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Total des quotas</p>
          <p className="text-2xl font-bold text-gray-900">{totalQuotas}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Quotas complétés</p>
          <p className="text-2xl font-bold text-green-600">{completedQuotas}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Taux de complétion</p>
          <p className="text-2xl font-bold text-blue-600">{completionRate.toFixed(1)}%</p>
        </div>
      </div>
    );
  };

  // Composant de légende
  const Legend: React.FC = () => (
    <div className="mb-6 bg-white p-4 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-3">Légende des couleurs</h3>
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
          <span className="text-sm">&lt; 50% - À renforcer</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
          <span className="text-sm">50-70% - En cours</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
          <span className="text-sm">≥ 70% - Bien avancé</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
          <span className="text-sm">100% - Complété</span>
        </div>
      </div>
    </div>
  );

  // Composant d'un quota individuel
  const QuotaItem: React.FC<{ quota: Quota }> = ({ quota }) => {
    const { percentage, color, status, isCompleted } = getQuotaStatus(quota);

    return (
      <div className="px-6 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 mb-4 lg:mb-0">
            <h3 className="text-lg font-medium text-gray-900">
              {quota.libelleReponse}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Objectif: {quota.objectifMinimum} - {quota.objectifMaximum} interviews
            </p>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {quota.completes}
              </p>
              <p className="text-xs text-gray-500">Complétés</p>
            </div>
            
            <div className="text-center">
              <p className={`text-lg font-semibold ${
                quota.restant === 0 ? 'text-green-600' : 'text-orange-600'
              }`}>
                {quota.restant}
              </p>
              <p className="text-xs text-gray-500">Restants</p>
            </div>
            
            <div className="text-center">
              <p className={`text-lg font-semibold ${
                isCompleted ? 'text-green-600' : 'text-blue-600'
              }`}>
                {percentage.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500">Progression</p>
            </div>
            
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(status, isCompleted)}`}>
              {status}
            </div>
          </div>
        </div>
        
        {/* Barre de progression */}
        <div className="mt-3">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Progression</span>
            <span>{percentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${color}`}
              style={{ width: `${Math.min(100, percentage)}%` }}
            ></div>
          </div>
        </div>
        
        {/* Informations supplémentaires */}
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
          <span>Objectif min: {quota.objectifMinimum}</span>
          <span>Objectif max: {quota.objectifMaximum}</span>
          <span className={quota.autoriserDepassement ? 'text-green-600' : 'text-red-600'}>
            Dépassement: {quota.autoriserDepassement ? 'Autorisé' : 'Non autorisé'}
          </span>
        </div>
      </div>
    );
  };

  // Composant d'un groupe de quotas
  const QuotaGroup: React.FC<{ variable: string; quotas: Quota[] }> = ({ variable, quotas }) => (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800">
          {variable}
        </h2>
      </div>
      
      <div className="divide-y divide-gray-200">
        {quotas.map((quota, index) => (
          <QuotaItem key={`${variable}-${index}`} quota={quota} />
        ))}
      </div>
    </div>
  );

  // Composant pour aucun quota trouvé
  const NoQuotasFound: React.FC = () => (
    <div className="text-center py-12">
      <div className="text-6xl mb-4">📊</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        Aucun quota trouvé
      </h3>
      <p className="text-gray-600">
        Aucun quota n'est défini pour cette enquête.
      </p>
    </div>
  );

  // États de chargement et d'erreur
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Suivi des Quotas - Enquête #{surveyId}
          </h1>
          <p className="text-gray-600 mt-2">
            Suivi visuel de l'atteinte des quotas avec code couleur
          </p>
          
          <GlobalStats quotas={quotas} />
        </div>

        <Legend />

        {/* Liste des quotas groupés par variable */}
        <div className="space-y-6">
          {Object.entries(groupedQuotas).map(([variable, quotasList]) => (
            <QuotaGroup key={variable} variable={variable} quotas={quotasList} />
          ))}
        </div>

        {quotas.length === 0 && <NoQuotasFound />}
      </div>
    </div>
  );
};

export default QuotaTracking;