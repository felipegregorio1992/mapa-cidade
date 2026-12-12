'use client';

import { useEffect, useState } from 'react';
import { Compass, Target, Eye, Heart, Users, MapPin, Loader2, BookOpen, Globe } from 'lucide-react';
import Link from 'next/link';

interface AboutContent {
  title: string;
  subtitle: string;
  description: string;
  mission: string;
  vision: string;
  values: string;
  teamDescription: string;
  stats: { label: string; value: string }[];
  contactEmail: string;
  contactPhone: string;
  heroImage?: string;
}

const defaultContent: AboutContent = {
  title: 'Sobre a TurismoEdu',
  subtitle: 'Turismo educacional inteligente para Maricá',
  description:
    'A TurismoEdu é uma plataforma de turismo educacional criada para conectar moradores e visitantes aos principais pontos turísticos, culturais, históricos e naturais de Maricá, RJ. Nossa missão é democratizar o acesso à informação turística de qualidade, promovendo o desenvolvimento sustentável da cidade e o fortalecimento da identidade caiçara.',
  mission:
    'Facilitar o acesso ao turismo educacional em Maricá, promovendo experiências enriquecedoras que conectam pessoas à história, cultura e natureza da cidade.',
  vision:
    'Ser a principal referência em turismo educacional do estado do Rio de Janeiro, transformando a forma como as pessoas descobrem e se relacionam com os destinos turísticos.',
  values:
    'Educação, sustentabilidade, acessibilidade, valorização da cultura local e inovação tecnológica a serviço do turismo.',
  teamDescription:
    'Nossa equipe é formada por profissionais apaixonados por turismo, tecnologia e educação, comprometidos em oferecer a melhor experiência para moradores e visitantes de Maricá.',
  stats: [
    { label: 'Locais Cadastrados', value: '50+' },
    { label: 'Categorias', value: '9' },
    { label: 'Avaliações', value: '200+' },
    { label: 'Usuários Ativos', value: '1.000+' },
  ],
  contactEmail: 'contato@turismoedu.marica.rj.gov.br',
  contactPhone: '(21) 2637-0100',
};

export default function SobrePage() {
  const [content, setContent] = useState<AboutContent>(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data?.about) {
          setContent({ ...defaultContent, ...data.about });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden mb-16 bg-gradient-to-br from-teal-600 to-emerald-700 min-h-[320px] flex items-center">
        {content.heroImage && (
          <img
            src={content.heroImage}
            alt="TurismoEdu"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 px-8 sm:px-14 py-14 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 rounded-full text-white text-sm font-medium mb-6">
            <BookOpen className="w-4 h-4" />
            Conheça o projeto
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
            {content.title}
          </h1>
          <p className="mt-4 text-teal-100 text-lg leading-relaxed">
            {content.subtitle}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-16">
        {content.stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
            <p className="text-3xl font-bold text-teal-600">{stat.value}</p>
            <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* About */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16 items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Quem somos</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line">{content.description}</p>
        </div>
        <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 border border-teal-100">
          <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Compass className="w-10 h-10 text-white" />
          </div>
          <p className="text-teal-800 font-semibold text-lg text-center">TurismoEdu Maricá</p>
          <div className="flex items-center gap-1 text-sm text-teal-600">
            <MapPin className="w-4 h-4" />
            Maricá, RJ — Brasil
          </div>
        </div>
      </div>

      {/* Mission / Vision / Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center mb-4">
            <Target className="w-6 h-6 text-teal-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Missão</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{content.mission}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-4">
            <Eye className="w-6 h-6 text-emerald-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Visão</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{content.vision}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-4">
            <Heart className="w-6 h-6 text-amber-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Valores</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{content.values}</p>
        </div>
      </div>

      {/* Team */}
      <div className="bg-gradient-to-br from-gray-50 to-teal-50/40 rounded-2xl border border-gray-100 p-8 mb-16">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-teal-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Nossa Equipe</h2>
        </div>
        <p className="text-gray-600 leading-relaxed max-w-2xl">{content.teamDescription}</p>
      </div>

      {/* Contact + CTA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Entre em Contato</h3>
          <div className="space-y-3">
            {content.contactEmail && (
              <a
                href={`mailto:${content.contactEmail}`}
                className="flex items-center gap-3 text-sm text-gray-600 hover:text-teal-600 transition-colors"
              >
                <Globe className="w-4 h-4 text-teal-500 shrink-0" />
                {content.contactEmail}
              </a>
            )}
            {content.contactPhone && (
              <a
                href={`tel:${content.contactPhone}`}
                className="flex items-center gap-3 text-sm text-gray-600 hover:text-teal-600 transition-colors"
              >
                <MapPin className="w-4 h-4 text-teal-500 shrink-0" />
                {content.contactPhone}
              </a>
            )}
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-teal-500 shrink-0" />
              Maricá, RJ — Brasil
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-white mb-2">Comece a explorar</h3>
            <p className="text-teal-100 text-sm">
              Descubra os pontos turísticos de Maricá e crie seu roteiro personalizado.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              href="/explorar"
              className="px-5 py-2.5 bg-white text-teal-700 text-sm font-semibold rounded-xl hover:bg-teal-50 transition-colors"
            >
              Explorar locais
            </Link>
            <Link
              href="/roteiro"
              className="px-5 py-2.5 bg-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/30 transition-colors"
            >
              Criar roteiro
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
