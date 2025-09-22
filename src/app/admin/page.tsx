"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { 
  Users, 
  FileText, 
  Database, 
  BarChart3, 
  Settings, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Trash2,
  Download,
  Search,
  Filter,
  Calendar,
  TrendingUp,
  Activity,
  Server,
  HardDrive,
  Zap,
  Crown,
  User,
  MoreHorizontal
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface User {
  id: string
  email: string
  name: string
  role: string
  createdAt: Date
  documentCount: number
  lastActive?: Date
}

interface SystemStats {
  totalUsers: number
  totalDocuments: number
  totalStorage: number
  activeUsers: number
  systemHealth: 'healthy' | 'warning' | 'error'
  uptime: string
}

interface RecentActivity {
  id: string
  type: 'user_created' | 'document_uploaded' | 'user_login' | 'system_event'
  description: string
  timestamp: Date
  user?: string
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  
  const [users, setUsers] = useState<User[]>([])
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null)
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("overview")
  const [updatingRole, setUpdatingRole] = useState<string | null>(null)

  // Vérifier si l'utilisateur est admin (pour la démo, on considère que tous les utilisateurs sont admin)
  useEffect(() => {
    if (status === "loading") return
    
    if (!session) {
      router.push("/auth/signin")
      return
    }

    // Vérifier si l'utilisateur a les droits d'administration
    if (session.user?.role !== 'ADMIN' && session.user?.role !== 'SUPER_ADMIN') {
      router.push("/")
      return
    }

    loadAdminData()
  }, [session, status])

  const loadAdminData = async () => {
    setLoading(true)
    try {
      // Simuler le chargement des données admin
      // Dans une vraie application, ces données viendraient d'API endpoints sécurisés
      
      // Données simulées pour les utilisateurs
      const mockUsers: User[] = [
        {
          id: "1",
          email: "admin@scanfix.com",
          name: "Admin User",
          role: "SUPER_ADMIN",
          createdAt: new Date("2024-01-01"),
          documentCount: 45,
          lastActive: new Date()
        },
        {
          id: "2",
          email: "manager@scanfix.com",
          name: "Manager User",
          role: "ADMIN",
          createdAt: new Date("2024-02-15"),
          documentCount: 23,
          lastActive: new Date(Date.now() - 86400000) // 1 jour ago
        },
        {
          id: "3",
          email: "user1@example.com",
          name: "John Doe",
          role: "USER",
          createdAt: new Date("2024-02-15"),
          documentCount: 23,
          lastActive: new Date(Date.now() - 86400000) // 1 jour ago
        },
        {
          id: "4",
          email: "user2@example.com",
          name: "Jane Smith",
          role: "USER",
          createdAt: new Date("2024-03-10"),
          documentCount: 67,
          lastActive: new Date(Date.now() - 3600000) // 1 heure ago
        }
      ]

      // Données simulées pour les statistiques système
      const mockStats: SystemStats = {
        totalUsers: 156,
        totalDocuments: 2847,
        totalStorage: 15.7 * 1024 * 1024 * 1024, // 15.7 GB
        activeUsers: 23,
        systemHealth: 'healthy',
        uptime: "99.9%"
      }

      // Données simulées pour l'activité récente
      const mockActivity: RecentActivity[] = [
        {
          id: "1",
          type: "user_created",
          description: "Nouvel utilisateur inscrit",
          timestamp: new Date(Date.now() - 300000), // 5 minutes ago
          user: "newuser@example.com"
        },
        {
          id: "2",
          type: "document_uploaded",
          description: "Document numérisé",
          timestamp: new Date(Date.now() - 600000), // 10 minutes ago
          user: "user1@example.com"
        },
        {
          id: "3",
          type: "user_login",
          description: "Connexion utilisateur",
          timestamp: new Date(Date.now() - 900000), // 15 minutes ago
          user: "user2@example.com"
        },
        {
          id: "4",
          type: "system_event",
          description: "Sauvegarde système effectuée",
          timestamp: new Date(Date.now() - 1800000) // 30 minutes ago
        }
      ]

      setUsers(mockUsers)
      setSystemStats(mockStats)
      setRecentActivity(mockActivity)
    } catch (error) {
      toast({
        title: "Erreur de chargement",
        description: "Impossible de charger les données administratives",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'user_created':
        return <Users className="h-4 w-4 text-blue-500" />
      case 'document_uploaded':
        return <FileText className="h-4 w-4 text-green-500" />
      case 'user_login':
        return <Shield className="h-4 w-4 text-purple-500" />
      case 'system_event':
        return <Server className="h-4 w-4 text-orange-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const getHealthColor = (health: SystemStats['systemHealth']) => {
    switch (health) {
      case 'healthy':
        return 'text-green-500'
      case 'warning':
        return 'text-yellow-500'
      case 'error':
        return 'text-red-500'
      default:
        return 'text-gray-500'
    }
  }

  const getHealthIcon = (health: SystemStats['systemHealth']) => {
    switch (health) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <Badge variant="secondary" className="bg-purple-100 text-purple-800">
            <Crown className="w-3 h-3 mr-1" />
            Super Admin
          </Badge>
        )
      case 'ADMIN':
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Shield className="w-3 h-3 mr-1" />
            Admin
          </Badge>
        )
      default:
        return (
          <Badge variant="outline" className="bg-gray-100 text-gray-800">
            <User className="w-3 h-3 mr-1" />
            User
          </Badge>
        )
    }
  }

  const updateUserRole = async (userId: string, newRole: string) => {
    setUpdatingRole(userId)
    try {
      // Simuler l'appel API pour mettre à jour le rôle
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === userId ? { ...user, role: newRole } : user
        )
      )
      
      toast({
        title: "Rôle mis à jour",
        description: "Le rôle de l'utilisateur a été mis à jour avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le rôle de l'utilisateur",
        variant: "destructive"
      })
    } finally {
      setUpdatingRole(null)
    }
  }

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Chargement du panneau d'administration...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative w-8 h-8">
                <div className="w-full h-full bg-primary rounded-lg flex items-center justify-center">
                  <Settings className="h-5 w-5 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold">Panneau d'Administration</h1>
                <p className="text-sm text-gray-600">Gérez votre plateforme Scanfix</p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              <Shield className="w-4 h-4 mr-2" />
              Administrateur
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Aperçu</TabsTrigger>
            <TabsTrigger value="users">Utilisateurs</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="system">Système</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Statistiques principales */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{systemStats?.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    {systemStats?.activeUsers} actifs ce mois
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{systemStats?.totalDocuments.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    +12% ce mois-ci
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Stockage Utilisé</CardTitle>
                  <HardDrive className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {systemStats ? formatFileSize(systemStats.totalStorage) : '0 GB'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    sur 50 GB disponibles
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Santé Système</CardTitle>
                  {systemStats && getHealthIcon(systemStats.systemHealth)}
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${getHealthColor(systemStats?.systemHealth)}`}>
                    {systemStats?.systemHealth === 'healthy' ? 'Bonne' : 
                     systemStats?.systemHealth === 'warning' ? 'Attention' : 'Erreur'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Uptime: {systemStats?.uptime}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Activité récente */}
              <Card>
                <CardHeader>
                  <CardTitle>Activité Récente</CardTitle>
                  <CardDescription>
                    Les dernières activités sur la plateforme
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center space-x-3">
                        {getActivityIcon(activity.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            {activity.description}
                          </p>
                          <p className="text-xs text-gray-500">
                            {activity.user && `par ${activity.user} • `}
                            {formatDate(activity.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Statistiques rapides */}
              <Card>
                <CardHeader>
                  <CardTitle>Statistiques Rapides</CardTitle>
                  <CardDescription>
                    Vue d'ensemble des performances
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Taux de conversion</span>
                      </div>
                      <span className="text-sm font-medium">23.5%</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Zap className="h-4 w-4 text-blue-500" />
                        <span className="text-sm">Temps de traitement</span>
                      </div>
                      <span className="text-sm font-medium">1.2s</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Database className="h-4 w-4 text-purple-500" />
                        <span className="text-sm">Précision OCR</span>
                      </div>
                      <span className="text-sm font-medium">94.2%</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Activity className="h-4 w-4 text-orange-500" />
                        <span className="text-sm">Requêtes/jour</span>
                      </div>
                      <span className="text-sm font-medium">15,847</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Gestion des Utilisateurs</CardTitle>
                <CardDescription>
                  Gérez tous les utilisateurs de la plateforme
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher des utilisateurs..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button>
                    <Users className="h-4 w-4 mr-2" />
                    Ajouter un utilisateur
                  </Button>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Inscrit le</TableHead>
                      <TableHead>Documents</TableHead>
                      <TableHead>Dernière activité</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          {updatingRole === user.id ? (
                            <Select
                              defaultValue={user.role}
                              onValueChange={(value) => updateUserRole(user.id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="USER">
                                  <div className="flex items-center">
                                    <User className="w-3 h-3 mr-2" />
                                    User
                                  </div>
                                </SelectItem>
                                <SelectItem value="ADMIN">
                                  <div className="flex items-center">
                                    <Shield className="w-3 h-3 mr-2" />
                                    Admin
                                  </div>
                                </SelectItem>
                                <SelectItem value="SUPER_ADMIN">
                                  <div className="flex items-center">
                                    <Crown className="w-3 h-3 mr-2" />
                                    Super Admin
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            getRoleBadge(user.role)
                          )}
                        </TableCell>
                        <TableCell>{formatDate(user.createdAt)}</TableCell>
                        <TableCell>{user.documentCount}</TableCell>
                        <TableCell>
                          {user.lastActive ? formatDate(user.lastActive) : 'Jamais'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setUpdatingRole(user.id)}>
                                  <Settings className="h-4 w-4 mr-2" />
                                  Modifier le rôle
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Download className="h-4 w-4 mr-2" />
                                  Exporter les données
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Supprimer l'utilisateur
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Documents par Type</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Factures</span>
                      <span className="text-sm font-medium">847</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Contrats</span>
                      <span className="text-sm font-medium">623</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Reçus</span>
                      <span className="text-sm font-medium">445</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Identités</span>
                      <span className="text-sm font-medium">234</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Autres</span>
                      <span className="text-sm font-medium">698</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Statistiques de Traitement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Documents traités</span>
                      <span className="text-sm font-medium">2,847</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Temps moyen</span>
                      <span className="text-sm font-medium">1.2s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Taux de réussite</span>
                      <span className="text-sm font-medium">98.5%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Erreurs</span>
                      <span className="text-sm font-medium">43</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Actions Rapides</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full justify-start">
                      <Download className="h-4 w-4 mr-2" />
                      Exporter les données
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Database className="h-4 w-4 mr-2" />
                      Nettoyer la base de données
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Générer un rapport
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>État du Système</CardTitle>
                  <CardDescription>
                    Informations sur l'état actuel du système
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Version de l'application</span>
                      <Badge variant="secondary">v2.1.0</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Version de Node.js</span>
                      <Badge variant="secondary">v18.17.0</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Base de données</span>
                      <Badge variant="outline" className="text-green-600">SQLite</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Mode maintenance</span>
                      <Badge variant="outline" className="text-green-600">Désactivé</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Dernière sauvegarde</span>
                      <span className="text-sm">Il y a 2 heures</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance</CardTitle>
                  <CardDescription>
                    Métriques de performance du système
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">CPU Usage</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                        </div>
                        <span className="text-sm">45%</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Mémoire</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{ width: '62%' }}></div>
                        </div>
                        <span className="text-sm">62%</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Disque</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                        </div>
                        <span className="text-sm">78%</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Réseau</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div className="bg-purple-600 h-2 rounded-full" style={{ width: '23%' }}></div>
                        </div>
                        <span className="text-sm">23%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Actions Système</CardTitle>
                <CardDescription>
                  Actions d'administration système
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-20 flex-col">
                    <Database className="h-6 w-6 mb-2" />
                    <span>Sauvegarder</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Zap className="h-6 w-6 mb-2" />
                    <span>Redémarrer</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Settings className="h-6 w-6 mb-2" />
                    <span>Configuration</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}