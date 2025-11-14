import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, Search, ExternalLink, BookOpen, Filter } from 'lucide-react';
import { researchArticles, researchCategories, type ResearchCategory } from '@shared/research-data';

export default function Research() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResearchCategory>('All Research');

  const filteredArticles = useMemo(() => {
    return researchArticles.filter(article => {
      const matchesCategory = selectedCategory === 'All Research' || article.category === selectedCategory;
      const matchesSearch = searchQuery === '' || 
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.authors.some(author => author.toLowerCase().includes(searchQuery.toLowerCase()));
      
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-black">
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Brain className="w-8 h-8 text-blue-400" />
          <h1 className="text-3xl font-bold text-blue-400" data-testid="text-research-title">MBTI Research Library</h1>
        </div>

        <p className="text-muted-foreground">
          Curated personality psychology research, MBTI studies, and academic insights into psychological type theory.
        </p>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search articles, authors, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-black border-blue-400/30 text-blue-400"
              data-testid="input-research-search"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filter by category:</span>
          {researchCategories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              data-testid={`button-filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </Button>
          ))}
        </div>

        <div className="text-sm text-muted-foreground">
          Showing {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
        </div>

        <div className="grid gap-6">
          {filteredArticles.map((article) => (
            <Card key={article.id} className="bg-black border-blue-400/30" data-testid={`card-article-${article.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="bg-blue-400/10 text-blue-400 border-blue-400/30">
                        {article.category}
                      </Badge>
                      <Badge variant="outline" className="bg-black text-muted-foreground">
                        {article.year}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl text-blue-400 mb-2">
                      {article.title}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {article.authors.join(', ')}
                      {article.journal && ` • ${article.journal}`}
                    </CardDescription>
                  </div>
                  {article.link && (
                    <Button 
                      variant="ghost" 
                      size="icon"
                      asChild
                    >
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`link-article-${article.id}`}
                      >
                        <ExternalLink className="w-4 h-4 text-blue-400" />
                      </a>
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {article.summary}
                </p>
                
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-4 h-4 text-blue-400" />
                    <h4 className="text-sm font-semibold text-blue-400">Key Findings:</h4>
                  </div>
                  <ul className="space-y-2 ml-6">
                    {article.keyFindings.map((finding, index) => (
                      <li key={index} className="text-sm text-muted-foreground list-disc">
                        {finding}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <Card className="bg-black border-blue-400/30">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2 text-blue-400">No Articles Found</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Try adjusting your search query or filter selection.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
