import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAppStore from '@/store/useAppStore';
import PDFExport from '@/components/PDFExport';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, AlertTriangle, FileText, CheckCircle2, XCircle, AlertCircle, Car, X } from 'lucide-react';
import GoogleMapRenderer from '@/components/map/GoogleMapRenderer';

interface AssignedAgent {
  _id: string;
  displayName: string;
  email: string;
  phone?: string;
  grade: string;
  unite: string;
  commissariat: string;
}

interface TheftReport {
  _id: string;
  reportId: string;
  vehicleType: string;
  brand?: string;
  model?: string;
  color?: string;
  licensePlate?: string;
  description: string;
  status: 'pending' | 'en_cours' | 'retrouve' | 'clos';
  priority: string;
  createdAt: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  assignedTo?: AssignedAgent;
  notes?: {
    content: string;
    createdAt: string;
    userId: string;
  }[];
}

interface TransformedReport {
  id: string;
  vehicleType: string;
  brand: string;
  model: string;
  color: string;
  licensePlate: string;
  description: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  date: string;
  status: 'en_cours' | 'retrouve' | 'clos';
}

const CitizenDashboard = () => {
  const { theftReports, fetchTheftReports } = useAppStore();
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);
  const [selectedReportForMap, setSelectedReportForMap] = useState<TransformedReport | null>(null);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  useEffect(() => {
    fetchTheftReports();
  }, [fetchTheftReports]);

  // Ajouter un log pour vérifier les signalements et leurs notes
  useEffect(() => {
    console.log('Signalements reçus:', theftReports);
    theftReports?.forEach(report => {
      console.log(`Signalement ${report.reportId}:`, {
        status: report.status,
        notes: report.notes?.map(note => ({
          content: note.content,
          createdAt: note.createdAt,
          userId: note.userId
        })),
        hasNotes: report.notes && report.notes.length > 0,
        notesCount: report.notes?.length || 0
      });
    });
  }, [theftReports]);

  const isExpanded = (reportId: string) => expandedReportId === reportId;
  const toggleExpand = (reportId: string) => {
    setExpandedReportId(isExpanded(reportId) ? null : reportId);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fonction pour formater l'ID MongoDB
  const formatMongoId = (id: string) => {
    if (!id) return 'ID non disponible';
    // Prend les 4 premiers caractères, ajoute un espace, puis les 4 suivants, etc.
    return `#${id.match(/.{1,4}/g)?.join(' ') || id}`;
  };

  // Fonction pour traduire le type de véhicule
  const translateVehicleType = (type: string) => {
    const translations: { [key: string]: string } = {
      'car': 'Voiture',
      'motorcycle': 'Moto',
      'bicycle': 'Vélo',
      'scooter': 'Scooter',
      'truck': 'Camion',
      'van': 'Fourgonnette',
      'bus': 'Bus',
      'other': 'Autre'
    };
    return translations[type.toLowerCase()] || type;
  };

  // Fonction pour traduire le statut
  const translateStatus = (status: string) => {
    const translations: { [key: string]: string } = {
      'pending': 'En attente',
      'investigating': 'En cours d\'investigation',
      'resolved': 'Résolu',
      'closed': 'Clos'
    };
    return translations[status.toLowerCase()] || status;
  };

  // Calculer les statistiques
  const stats = {
    total: theftReports?.length || 0,
    enCours: theftReports?.filter(report => report.status === 'en_cours').length || 0,
    retrouve: theftReports?.filter(report => report.status === 'retrouve').length || 0,
    clos: theftReports?.filter(report => report.status === 'clos').length || 0
  };

  const openMapModal = (report: TheftReport, e: React.MouseEvent) => {
    e.stopPropagation(); // Empêche l'expansion du signalement
    // Transformer le signalement dans le format attendu par GoogleMapRenderer
    const transformedReport: TransformedReport = {
      id: report.reportId,
      vehicleType: report.vehicleType,
      brand: report.brand || '',
      model: report.model || '',
      color: report.color || '',
      licensePlate: report.licensePlate || '',
      description: report.description || '',
      location: {
        lat: report.location.latitude,
        lng: report.location.longitude,
        address: report.location.address
      },
      date: report.createdAt,
      status: report.status === 'pending' ? 'en_cours' : report.status
    };
    setSelectedReportForMap(transformedReport);
    setIsMapModalOpen(true);
  };

  const closeMapModal = () => {
    setIsMapModalOpen(false);
    setSelectedReportForMap(null);
  };

  return (
    <div className="container mx-auto px-4 py-8 bg-gray-50/30">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Tableau de bord</h1>
      
      {/* Widgets statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        {/* Total des signalements */}
        <div className="rounded-xl border bg-card text-card-foreground overflow-hidden border-none shadow-lg hover:shadow-xl transition-shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-br from-neutral-100 to-neutral-200">
            <h3 className="tracking-tight text-sm font-medium">Total des signalements</h3>
            <FileText className="h-4 w-4 text-neutral-900" />
          </div>
          <div className="p-6 pt-0 bg-white">
            <div className="text-2xl font-bold text-neutral-900">{stats.total}</div>
          </div>
        </div>

        {/* Signalements en cours */}
        <div className="rounded-xl border bg-card text-card-foreground overflow-hidden border-none shadow-lg hover:shadow-xl transition-shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-br from-neutral-100 to-neutral-200">
            <h3 className="tracking-tight text-sm font-medium">En cours</h3>
            <AlertCircle className="h-4 w-4 text-neutral-900" />
          </div>
          <div className="p-6 pt-0 bg-white">
            <div className="text-2xl font-bold text-neutral-900">{stats.enCours}</div>
          </div>
        </div>

        {/* Signalements retrouvés */}
        <div className="rounded-xl border bg-card text-card-foreground overflow-hidden border-none shadow-lg hover:shadow-xl transition-shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-br from-neutral-100 to-neutral-200">
            <h3 className="tracking-tight text-sm font-medium">Retrouvés</h3>
            <CheckCircle2 className="h-4 w-4 text-neutral-900" />
          </div>
          <div className="p-6 pt-0 bg-white">
            <div className="text-2xl font-bold text-neutral-900">{stats.retrouve}</div>
          </div>
        </div>

        {/* Signalements clos */}
        <div className="rounded-xl border bg-card text-card-foreground overflow-hidden border-none shadow-lg hover:shadow-xl transition-shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-br from-neutral-100 to-neutral-200">
            <h3 className="tracking-tight text-sm font-medium">Clos</h3>
            <XCircle className="h-4 w-4 text-neutral-900" />
          </div>
          <div className="p-6 pt-0 bg-white">
            <div className="text-2xl font-bold text-neutral-900">{stats.clos}</div>
          </div>
        </div>
      </div>

      {/* Modal de la carte */}
      <AnimatePresence>
        {isMapModalOpen && selectedReportForMap && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={closeMapModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] relative"
              onClick={e => e.stopPropagation()}
            >
              {/* En-tête du modal */}
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">
                  Localisation du signalement
                </h3>
                <button
                  onClick={closeMapModal}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              {/* Contenu du modal */}
              <div className="p-4 h-[calc(80vh-4rem)]">
                <div className="h-full rounded-lg overflow-hidden">
                  <GoogleMapRenderer
                    signalements={[selectedReportForMap]}
                    selectedSignalement={selectedReportForMap}
                    onSignalementSelect={() => {}}
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Liste des signalements */}
      <h2 className="text-2xl font-semibold mb-6 text-gray-800">Mes signalements récents</h2>
      <div className="grid gap-6">
        {theftReports?.map((report, index) => (
          <Card 
            key={`report-${report.reportId || index}`}
            className="cursor-pointer hover:shadow-xl transition-all duration-300 border border-gray-100 bg-white shadow-md overflow-hidden"
            onClick={() => toggleExpand(report.reportId)}
          >
            <CardContent className="p-0">
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* En-tête du signalement */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-lg">
                          <Car className="h-5 w-5 text-neutral-900" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {translateVehicleType(report.vehicleType)} - {report.brand} {report.model}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant="outline"
                          className={`${
                            report.status === 'pending'
                              ? 'bg-neutral-900 text-white border border-neutral-900'
                              : report.status === 'en_cours'
                              ? 'bg-neutral-300 text-neutral-900 border border-neutral-400'
                              : report.status === 'retrouve'
                              ? 'bg-white text-neutral-900 border border-neutral-300'
                              : report.status === 'clos'
                              ? 'bg-gradient-to-br from-gray-50 to-gray-100 text-gray-700 border border-gray-200'
                              : 'bg-gradient-to-br from-gray-50 to-gray-100 text-gray-700 border border-gray-200'
                          }`}
                        >
                          {report.status === 'pending' 
                            ? 'En attente'
                            : report.status === 'investigating'
                            ? 'En cours d\'investigation'
                            : report.status === 'resolved'
                            ? 'Résolu'
                            : report.status === 'closed'
                            ? 'Clos'
                            : translateStatus(report.status)}
                        </Badge>
                        {report.status === 'pending' && (
                          <Badge 
                            variant="outline"
                            className={`${
                              report.priority === 'high'
                                ? 'bg-neutral-900 text-white border border-neutral-900'
                                : report.priority === 'medium'
                                ? 'bg-neutral-300 text-neutral-900 border border-neutral-400'
                                : 'bg-white text-neutral-900 border border-neutral-300'
                            }`}
                          >
                            {report.priority === 'high' 
                              ? 'Priorité élevée'
                              : report.priority === 'medium'
                              ? 'Priorité moyenne'
                              : 'Priorité basse'}
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2 bg-gradient-to-br from-gray-50 to-gray-100 px-3 py-1.5 rounded-full">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span>{formatDate(report.createdAt)}</span>
                      </div>
                      <button
                        onClick={(e) => openMapModal(report, e)}
                        className="flex items-center gap-2 bg-gradient-to-br from-gray-50 to-gray-100 px-3 py-1.5 rounded-full hover:from-gray-100 hover:to-gray-200 transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span>{report.location.address}</span>
                      </button>
                      {report.priority === 'high' && (
                        <div className="flex items-center gap-2 bg-gradient-to-br from-neutral-100 to-neutral-200 px-3 py-1.5 rounded-full text-neutral-900">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Priorité haute</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions rapides */}
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium text-gray-500 bg-gradient-to-br from-gray-50 to-gray-100 px-3 py-1.5 rounded-full">
                      {formatMongoId(report.reportId)}
                    </div>
                    <div className="h-6 w-px bg-gray-200"></div>
                    <button 
                      className="text-neutral-900 hover:text-neutral-600 text-sm font-medium bg-gradient-to-br from-neutral-100 to-neutral-200 px-3 py-1.5 rounded-full hover:from-neutral-200 hover:to-neutral-300 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Ajouter ici la logique pour voir les détails
                      }}
                    >
                      Voir détails
                    </button>
                  </div>
                </div>

                {/* Description courte */}
                <p className="mt-4 text-gray-600 line-clamp-2 pl-2 border-l-2 border-gray-200">{report.description}</p>
              </div>

              {/* Section détaillée */}
              <AnimatePresence>
                {isExpanded(report.reportId) && (
                  <motion.div
                    key={`expanded-${report.reportId || index}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-gray-100 bg-gradient-to-br from-gray-50 to-gray-100"
                  >
                    <div className="p-6 grid md:grid-cols-2 gap-6">
                      {/* Détails du véhicule */}
                      <div className="space-y-4">
                        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                          <Car className="h-4 w-4 text-neutral-900" />
                          Détails du véhicule
                        </h4>
                        <div className="bg-white rounded-lg p-4 space-y-3 shadow-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Type</span>
                            <span className="font-medium">{translateVehicleType(report.vehicleType)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Marque</span>
                            <span className="font-medium">{report.brand}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Modèle</span>
                            <span className="font-medium">{report.model}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Plaque d'immatriculation</span>
                            <span className="font-medium">{report.licensePlate}</span>
                          </div>
                          {report.assignedTo && (
                            <>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Agent assigné</span>
                                <span className="font-medium">{report.assignedTo.displayName}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Grade</span>
                                <span className="font-medium">{report.assignedTo.grade}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Unité</span>
                                <span className="font-medium">{report.assignedTo.unite}</span>
                              </div>
                              {report.assignedTo.phone && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Téléphone</span>
                                  <span className="font-medium">{report.assignedTo.phone}</span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* Description complète */}
                      <div className="space-y-4">
                        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                          <FileText className="h-4 w-4 text-neutral-900" />
                          Description complète
                        </h4>
                        <div className="bg-white rounded-lg p-4 shadow-sm">
                          <p className="text-gray-600">{report.description}</p>
                        </div>
                      </div>

                      {/* Notes d'intervention */}
                      {report.notes && report.notes.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-neutral-900" />
                            Notes d'intervention
                          </h4>
                          <div className="bg-white rounded-lg p-4 shadow-sm space-y-4">
                            {report.notes.map((note, index) => (
                              <div key={index} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm text-gray-500">
                                    {new Date(note.createdAt).toLocaleDateString('fr-FR', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                                <p className="text-gray-600">{note.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="p-6 pt-0 flex justify-end">
                      <PDFExport report={report} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        ))}

        {(!theftReports || theftReports.length === 0) && (
          <Card key="no-reports" className="border border-gray-100 bg-white shadow-md">
            <CardContent className="py-12">
              <div className="text-center">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun signalement</h3>
                <p className="mt-2 text-gray-500">
                  Vous n'avez pas encore créé de signalement. Créez-en un pour commencer.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboard;