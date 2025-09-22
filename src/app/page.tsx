"use client"

import { useState, useEffect } from "react"
import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Upload, 
  Search, 
  FileText, 
  Image, 
  Download, 
  Eye, 
  Trash2, 
  Filter, 
  LogOut, 
  X, 
  Shield, 
  Zap, 
  Brain, 
  BarChart3, 
  Users, 
  CheckCircle,
  ArrowRight,
  Star,
  FileDigit,
  Database,
  Cloud,
  Lock,
  Settings,
  Camera
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import CameraComponent from "@/components/CameraComponent"

interface Document {
  id: string
  filename: string
  originalName: string
  fileSize: number
  mimeType: string
  uploadedAt: Date
  aiTitle?: string
  aiDescription?: string
  documentType?: {
    name: string
    confidence: number
  }
  categories?: Array<{
    name: string
    color?: string
  }>
}

export default function Home() {
  const { data: session, status } = useSession()
  const [documents, setDocuments] = useState<Document[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>("all")
  const [availableCategories, setAvailableCategories] = useState<string[]>([])
  const [availableDocumentTypes, setAvailableDocumentTypes] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const { toast } = useToast()

  // Load documents on initial mount and when session changes
  useEffect(() => {
    if (session) {
      loadDocuments()
    }
  }, [session])

  const handleSearch = async () => {
    try {
      const params = new URLSearchParams({
        q: searchQuery,
        page: "1",
        limit: "50"
      })

      // Add filters if they're set
      if (selectedCategory !== "all") {
        params.append("category", selectedCategory)
      }
      if (selectedDocumentType !== "all") {
        params.append("type", selectedDocumentType)
      }

      const response = await fetch(`/api/documents/search?${params}`)
      if (!response.ok) throw new Error("Search failed")

      const result = await response.json()
      setDocuments(result.documents || [])
    } catch (error) {
      console.error("Search error:", error)
      toast({
        title: "Échec de la recherche",
        description: "Une erreur s'est produite lors de la recherche de vos documents.",
        variant: "destructive",
      })
    }
  }

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (session) {
        if (searchQuery.trim() || selectedCategory !== "all" || selectedDocumentType !== "all") {
          handleSearch()
        } else {
          // Load all documents when no filters are applied
          loadDocuments()
        }
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchQuery, selectedCategory, selectedDocumentType, session])

  const loadDocuments = async () => {
    try {
      const response = await fetch(`/api/documents/search?q=&page=1&limit=50`)
      if (!response.ok) throw new Error("Échec du chargement des documents")

      const result = await response.json()
      const docs = result.documents || []
      setDocuments(docs)

      // Extract unique categories and document types
      const categories = new Set<string>()
      const documentTypes = new Set<string>()

      docs.forEach(doc => {
        doc.categories?.forEach(cat => categories.add(cat.name))
        if (doc.documentType?.name) {
          documentTypes.add(doc.documentType.name)
        }
      })

      setAvailableCategories(Array.from(categories))
      setAvailableDocumentTypes(Array.from(documentTypes))
    } catch (error) {
      console.error("Erreur de chargement des documents:", error)
    }
  }

  // Show loading state while checking session
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Chargement...</p>
        </div>
      </div>
    )
  }

  // Show professional landing page if not authenticated
  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="relative w-8 h-8">
                  <div className="w-full h-full bg-primary rounded-lg flex items-center justify-center">
                    <FileDigit className="h-5 w-5 text-white" />
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">Scanfix</h1>
              </div>
              <nav className="hidden md:flex space-x-8">
                <a href="#features" className="text-gray-600 hover:text-primary transition-colors">Fonctionnalités</a>
                <a href="#how-it-works" className="text-gray-600 hover:text-primary transition-colors">Comment ça marche</a>
                <a href="#pricing" className="text-gray-600 hover:text-primary transition-colors">Tarifs</a>
              </nav>
              <Button onClick={() => signIn()} className="bg-primary hover:bg-primary/90">
                Se connecter
              </Button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center">
            <div className="max-w-4xl mx-auto">
              <Badge variant="secondary" className="mb-4 bg-blue-100 text-blue-800">
                <Zap className="w-4 h-4 mr-2" />
                Nouvelle génération de numérisation
              </Badge>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                Numérisation Intelligente de Documents avec{" "}
                <span className="text-primary">Scanfix</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                Transformez vos documents papier en données structurées grâce à notre IA avancée. 
                OCR précis, classification automatique et recherche intelligente en un seul clic.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={() => signIn()} className="bg-primary hover:bg-primary/90 text-lg px-8 py-3">
                  Commencer gratuitement
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" className="text-lg px-8 py-3">
                  Voir la démo
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Fonctionnalités Puissantes
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Découvrez comment Scanfix révolutionne la gestion de vos documents
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <Brain className="h-6 w-6 text-blue-600" />
                  </div>
                  <CardTitle className="text-xl">OCR Avancé</CardTitle>
                  <CardDescription>
                    Extraction de texte précise depuis images et PDF avec notre technologie de reconnaissance optique de caractères de pointe
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <FileText className="h-6 w-6 text-green-600" />
                  </div>
                  <CardTitle className="text-xl">Classification IA</CardTitle>
                  <CardDescription>
                    Organisation automatique de vos documents par catégorie : factures, contrats, reçus, et bien plus
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <Search className="h-6 w-6 text-purple-600" />
                  </div>
                  <CardTitle className="text-xl">Recherche Intelligente</CardTitle>
                  <CardDescription>
                    Trouvez instantanément n'importe quel document par son contenu, son type ou sa catégorie
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                    <Shield className="h-6 w-6 text-orange-600" />
                  </div>
                  <CardTitle className="text-xl">Sécurité Maximale</CardTitle>
                  <CardDescription>
                    Vos documents sont cryptés et stockés en toute sécurité avec authentification forte
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                    <Cloud className="h-6 w-6 text-red-600" />
                  </div>
                  <CardTitle className="text-xl">Accès Cloud</CardTitle>
                  <CardDescription>
                    Accédez à vos documents depuis n'importe où, sur tous vos appareils
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                    <BarChart3 className="h-6 w-6 text-indigo-600" />
                  </div>
                  <CardTitle className="text-xl">Analytiques</CardTitle>
                  <CardDescription>
                    Suivez l'utilisation de vos documents avec des tableaux de bord détaillés
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Comment ça Marche
              </h2>
              <p className="text-xl text-gray-600">
                Trois étapes simples pour numériser vos documents
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">1. Téléchargez</h3>
                <p className="text-gray-600">
                  Glissez-déposez vos documents ou sélectionnez-les depuis votre appareil
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">2. Analysez</h3>
                <p className="text-gray-600">
                  Notre IA extrait le texte et classe automatiquement vos documents
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">3. Trouvez</h3>
                <p className="text-gray-600">
                  Recherchez et accédez instantanément à tous vos documents
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary">
          <div className="container mx-auto px-4 text-center">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-4xl font-bold text-white mb-4">
                Prêt à Révolutionner votre Gestion de Documents ?
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Rejoignez des milliers d'utilisateurs qui font confiance à Scanfix
              </p>
              <Button size="lg" onClick={() => signIn()} variant="secondary" className="text-lg px-8 py-3">
                Commencer Gratuitement
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-12">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <div className="relative w-8 h-8">
                    <div className="w-full h-full bg-primary rounded-lg flex items-center justify-center">
                      <FileDigit className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold">Scanfix</h3>
                </div>
                <p className="text-gray-400">
                  Numérisation intelligente de documents propulsée par l'IA
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-4">Produit</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Fonctionnalités</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Tarifs</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">API</a></li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-4">Entreprise</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">À propos</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Carrières</a></li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-4">Support</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Centre d'aide</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Mentions légales</a></li>
                </ul>
              </div>
            </div>

            <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
              <p>&copy; 2024 Scanfix. Tous droits réservés.</p>
            </div>
          </div>
        </footer>
      </div>
    )
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleCameraCapture = (imageData: string) => {
    // Convert base64 to File
    const base64Data = imageData.split(',')[1]
    const byteCharacters = atob(base64Data)
    const byteNumbers = new Array(byteCharacters.length)
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: 'image/jpeg' })
    const file = new File([blob], `document_${Date.now()}.jpg`, { type: 'image/jpeg' })
    
    setSelectedFile(file)
    toast({
      title: "Photo capturée",
      description: "Le document a été capturé avec succès",
    })
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file && (file.type.startsWith("image/") || file.type === "application/pdf")) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setUploadProgress(0)

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Create FormData for file upload
      const formData = new FormData()
      formData.append("file", selectedFile)

      // Upload to API
      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const result = await response.json()
      
      // Add to documents list
      const newDocument: Document = {
        id: result.document.id,
        filename: result.document.filename,
        originalName: result.document.originalName,
        fileSize: result.document.fileSize,
        mimeType: result.document.mimeType,
        uploadedAt: new Date(result.document.uploadedAt),
        aiTitle: result.document.aiTitle,
        aiDescription: result.document.aiDescription,
        documentType: result.document.documentType,
        categories: result.document.categories
      }

      setDocuments(prev => [newDocument, ...prev])
      setSelectedFile(null)
      setUploadProgress(100)
      
      // Reload documents to get updated list
      loadDocuments()
      
      toast({
        title: "Document numérisé avec succès",
        description: "Votre document a été traité et catégorisé.",
      })
    } catch (error) {
      toast({
        title: "Échec de la numérisation",
        description: "Une erreur s'est produite lors de la numérisation de votre document.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      setTimeout(() => setUploadProgress(0), 1000)
    }
  }

  const clearFilters = () => {
    setSelectedCategory("all")
    setSelectedDocumentType("all")
    setSearchQuery("")
  }

  const hasActiveFilters = selectedCategory !== "all" || selectedDocumentType !== "all" || searchQuery.trim() !== ""

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return <Image className="h-8 w-8 text-blue-500" alt="Document" />
    return <FileText className="h-8 w-8 text-gray-500" />
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative w-8 h-8">
                <div className="w-full h-full bg-primary rounded-lg flex items-center justify-center">
                  <FileDigit className="h-5 w-5 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-bold">Scanfix</h1>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher des documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowFilters(!showFilters)}
                  className={hasActiveFilters ? "border-primary flex-1 sm:flex-none" : "flex-1 sm:flex-none"}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                  {hasActiveFilters && (
                    <span className="ml-1 w-2 h-2 bg-primary rounded-full"></span>
                  )}
                </Button>
              </div>
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <span className="text-sm text-muted-foreground truncate flex-1">
                  Bienvenue, {session.user?.name || session.user?.email}
                </span>
                {(session.user?.role === 'ADMIN' || session.user?.role === 'SUPER_ADMIN') && (
                  <Link href="/admin">
                    <Button variant="outline" size="sm" className="flex-shrink-0">
                      <Settings className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Admin</span>
                    </Button>
                  </Link>
                )}
                <Button variant="outline" size="sm" onClick={() => signOut()} className="flex-shrink-0">
                  <LogOut className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Déconnexion</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-card border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
              <h3 className="text-lg font-medium">Filtres</h3>
              <div className="flex items-center space-x-2">
                {hasActiveFilters && (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Tout effacer</span>
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Catégorie</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    {availableCategories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Type de document</label>
                <Select value={selectedDocumentType} onValueChange={setSelectedDocumentType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    {availableDocumentTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Filtres actifs</label>
                <div className="flex flex-wrap gap-2 max-h-20 overflow-y-auto">
                  {selectedCategory !== "all" && (
                    <Badge variant="secondary" className="text-xs">
                      Catégorie: {selectedCategory}
                      <X 
                        className="h-3 w-3 ml-1 cursor-pointer" 
                        onClick={() => setSelectedCategory("all")}
                      />
                    </Badge>
                  )}
                  {selectedDocumentType !== "all" && (
                    <Badge variant="secondary" className="text-xs">
                      Type: {selectedDocumentType}
                      <X 
                        className="h-3 w-3 ml-1 cursor-pointer" 
                        onClick={() => setSelectedDocumentType("all")}
                      />
                    </Badge>
                  )}
                  {searchQuery.trim() && (
                    <Badge variant="secondary" className="text-xs">
                      Recherche: {searchQuery.length > 15 ? `${searchQuery.substring(0, 15)}...` : searchQuery}
                      <X 
                        className="h-3 w-3 ml-1 cursor-pointer" 
                        onClick={() => setSearchQuery("")}
                      />
                    </Badge>
                  )}
                  {!hasActiveFilters && (
                    <span className="text-sm text-muted-foreground">Aucun filtre actif</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="upload" className="text-xs sm:text-sm">Numérisation</TabsTrigger>
            <TabsTrigger value="documents" className="text-xs sm:text-sm">Documents</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs sm:text-sm">Analytiques</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Numériser un nouveau document</CardTitle>
                <CardDescription>
                  Numérisez vos documents pour un traitement OCR automatique et une classification intelligente
                </CardDescription>
              </CardHeader>
              <CardContent>
                {showCamera ? (
                  <CameraComponent 
                    onCapture={handleCameraCapture}
                    onClose={() => setShowCamera(false)}
                  />
                ) : (
                  <>
                    {/* Section principale de prise de photo - mise en avant */}
                    <div className="mb-6">
                      <div className="text-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Numériser un document avec votre caméra
                        </h3>
                        <p className="text-sm text-gray-600">
                          La méthode la plus rapide pour numériser vos documents
                        </p>
                      </div>
                      
                      <Button 
                        onClick={() => setShowCamera(true)} 
                        className="w-full h-32 text-lg bg-primary hover:bg-primary/90 flex flex-col items-center justify-center space-y-2"
                        size="lg"
                      >
                        <Camera className="h-8 w-8" />
                        <span>Prendre une photo</span>
                        <span className="text-xs opacity-80">Utiliser la caméra de votre appareil</span>
                      </Button>
                    </div>

                    {/* Séparateur */}
                    <div className="relative my-6">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500">ou</span>
                      </div>
                    </div>

                    {/* Section glisser-déposer - réduite */}
                    <div>
                      <div className="text-center mb-3">
                        <h4 className="text-sm font-medium text-gray-700">
                          Importer depuis vos fichiers
                        </h4>
                      </div>
                      
                      <div
                        className="border border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors cursor-pointer bg-gray-50"
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById("file-input")?.click()}
                      >
                        <Upload className="mx-auto h-6 w-6 text-gray-400 mb-2" />
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          Glissez-déposez vos documents
                        </p>
                        <p className="text-xs text-gray-500 mb-2">
                          ou cliquez pour sélectionner
                        </p>
                        <p className="text-xs text-gray-400">
                          JPG, PNG, GIF, WebP, PDF
                        </p>
                        <input
                          id="file-input"
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={handleFileSelect}
                        />
                      </div>
                    </div>

                    {selectedFile && (
                      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <FileText className="h-8 w-8 text-blue-600" />
                            <div>
                              <p className="font-medium text-blue-900">{selectedFile.name}</p>
                              <p className="text-sm text-blue-600">
                                {formatFileSize(selectedFile.size)} • {selectedFile.type}
                              </p>
                            </div>
                          </div>
                          <Button onClick={() => setSelectedFile(null)} variant="outline" size="sm">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        {isUploading && (
                          <div className="mt-4">
                            <Progress value={uploadProgress} className="w-full" />
                            <p className="text-sm text-blue-600 mt-2">
                              {uploadProgress < 90 ? "Numérisation en cours..." : "Traitement avec l'IA..."}
                            </p>
                          </div>
                        )}
                        {!isUploading && (
                          <Button onClick={handleUpload} className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                            Numériser le document
                          </Button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <div className="grid gap-4">
              {documents.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Aucun document trouvé
                    </h3>
                    <p className="text-gray-500 text-center mb-4">
                      Commencez par numériser votre premier document
                    </p>
                    <Button onClick={() => document.getElementById("file-input")?.click()}>
                      Numériser un document
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                documents.map((document) => (
                  <Card key={document.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      {/* En-tête du document avec icône et informations de base */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          {getFileIcon(document.mimeType)}
                          <div className="flex-1">
                            {/* Titre IA ou nom du fichier */}
                            <h3 className="font-medium text-lg text-gray-900">
                              {document.aiTitle || document.originalName}
                            </h3>
                            {document.aiTitle && document.aiTitle !== document.originalName && (
                              <p className="text-sm text-gray-500 mt-1">
                                Fichier: {document.originalName}
                              </p>
                            )}
                            <p className="text-sm text-gray-500 mt-1">
                              {formatFileSize(document.fileSize)} • {new Date(document.uploadedAt).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-2" />
                            Voir
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4 mr-2" />
                            Télécharger
                          </Button>
                        </div>
                      </div>

                      {/* Description IA */}
                      {document.aiDescription && (
                        <div className="mb-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                          <p className="text-sm text-blue-800">
                            <span className="font-medium">Analyse IA:</span> {document.aiDescription}
                          </p>
                        </div>
                      )}

                      {/* Tags et catégories */}
                      <div className="space-y-2">
                        {/* Type de document */}
                        {document.documentType && (
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-700">Type:</span>
                            <Badge variant="secondary" className="bg-indigo-100 text-indigo-800">
                              {document.documentType.name}
                              {document.documentType.confidence && (
                                <span className="ml-1 text-xs opacity-75">
                                  ({Math.round(document.documentType.confidence * 100)}%)
                                </span>
                              )}
                            </Badge>
                          </div>
                        )}

                        {/* Catégories */}
                        {document.categories && document.categories.length > 0 && (
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-700">Catégories:</span>
                            <div className="flex flex-wrap gap-1">
                              {document.categories.map((category) => (
                                <Badge 
                                  key={category.name} 
                                  variant="outline" 
                                  className="text-xs"
                                  style={{ 
                                    backgroundColor: category.color ? `${category.color}20` : undefined,
                                    borderColor: category.color || undefined,
                                    color: category.color || undefined
                                  }}
                                >
                                  {category.name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{documents.length}</div>
                  <p className="text-xs text-muted-foreground">
                    +12% par rapport au mois dernier
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Espace Utilisé</CardTitle>
                  <Database className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatFileSize(documents.reduce((total, doc) => total + doc.fileSize, 0))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    2.1 GB disponibles
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Types Uniques</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{availableDocumentTypes.length}</div>
                  <p className="text-xs text-muted-foreground">
                    Catégories actives
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Précision OCR</CardTitle>
                  <Brain className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">94.2%</div>
                  <p className="text-xs text-muted-foreground">
                    +2.1% d'amélioration
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Documents par Type</CardTitle>
                <CardDescription>
                  Répartition de vos documents par catégorie
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {availableDocumentTypes.slice(0, 5).map((type) => {
                    const count = documents.filter(doc => doc.documentType?.name === type).length
                    const percentage = documents.length > 0 ? (count / documents.length) * 100 : 0
                    return (
                      <div key={type} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{type}</span>
                          <span>{count} documents ({percentage.toFixed(1)}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}