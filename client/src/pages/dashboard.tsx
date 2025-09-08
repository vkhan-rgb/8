import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { useLanguage } from "@/contexts/language-provider";
import { ScanAnalyticsChart } from "@/components/charts/scan-analytics-chart";
import { QRCodeTable } from "@/components/qr/qr-code-table";
import { ActivationKeyForm } from "@/components/user/activation-key-form";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { QrCode } from "@shared/schema";
import { 
  QrCode as QrCodeIcon, 
  TrendingUp, 
  Calendar, 
  Battery,
  ArrowUp,
  ArrowDown,
  Activity
} from "lucide-react";

export default function Dashboard() {
  const { t } = useLanguage();
  const { data: dashboardStats, isLoading: statsLoading } = useQuery<{
    totalQrCodes: number;
    totalScans: number;
    monthlyScans: number;
    remainingQuota: number;
  }>({
    queryKey: ["/api/analytics/dashboard"],
  });

  const { data: qrCodes = [], isLoading: qrCodesLoading } = useQuery<QrCode[]>({
    queryKey: ["/api/qr-codes"],
  });

  const stats = dashboardStats || {
    totalQrCodes: 0,
    totalScans: 0,
    monthlyScans: 0,
    remainingQuota: 0,
  };

  const recentQrCodes = Array.isArray(qrCodes) ? qrCodes.slice(0, 5) : [];

  const StatCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    iconColor,
    isLoading 
  }: {
    title: string;
    value: string | number;
    change?: string;
    icon: any;
    iconColor: string;
    isLoading?: boolean;
  }) => (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{title}</p>
            <div className="text-3xl font-bold text-foreground" data-testid={`stat-${title.toLowerCase().replace(/ /g, '-')}`}>
              {isLoading ? (
                <div className="h-8 w-20 bg-muted rounded loading-skeleton" />
              ) : (
                typeof value === 'number' ? value.toLocaleString() : value
              )}
            </div>
            {change && !isLoading && (
              <p className={`text-sm mt-1 flex items-center ${
                change.includes('+') ? 'text-emerald-600' : 'text-orange-600'
              }`}>
                {change.includes('+') ? (
                  <ArrowUp className="w-3 h-3 mr-1" />
                ) : (
                  <ArrowDown className="w-3 h-3 mr-1" />
                )}
                {change}
              </p>
            )}
          </div>
          <div className={`w-12 h-12 ${iconColor} rounded-lg flex items-center justify-center`}>
            <Icon className="text-xl" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const mockActivities = [
    {
      icon: QrCodeIcon,
      iconColor: "bg-blue-100 text-blue-600",
      title: t('dashboard.activity.qr_created'),
      description: t('dashboard.activity.product_landing'),
      time: t('dashboard.time.hours_ago_2'),
    },
    {
      icon: TrendingUp,
      iconColor: "bg-green-100 text-green-600",
      title: t('dashboard.activity.high_scan'),
      description: t('dashboard.activity.contact_card_scans'),
      time: t('dashboard.time.hours_ago_3'),
    },
    {
      icon: Activity,
      iconColor: "bg-purple-100 text-purple-600",
      title: t('dashboard.activity.qr_updated'),
      description: t('dashboard.activity.event_registration'),
      time: t('dashboard.time.day_ago'),
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("dashboard.title")} 
        description={t("dashboard.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title={t('dashboard.total_qr_codes')}
            value={stats.totalQrCodes}
            change={t('dashboard.change_month_12')}
            icon={QrCodeIcon}
            iconColor="bg-blue-100 text-blue-600"
            isLoading={statsLoading}
          />
          <StatCard
            title={t('dashboard.total_scans')}
            value={stats.totalScans}
            change={t('dashboard.change_month_23')}
            icon={TrendingUp}
            iconColor="bg-green-100 text-green-600"
            isLoading={statsLoading}
          />
          <StatCard
            title={t('dashboard.this_month')}
            value={stats.monthlyScans}
            change={t('dashboard.change_vs_last_18')}
            icon={Calendar}
            iconColor="bg-purple-100 text-purple-600"
            isLoading={statsLoading}
          />
          <StatCard
            title={t('dashboard.remaining_quota')}
            value={stats.remainingQuota}
            change={stats.remainingQuota <= 3 ? t('dashboard.running_low') : undefined}
            icon={Battery}
            iconColor={stats.remainingQuota <= 3 ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600"}
            isLoading={statsLoading}
          />
        </div>

        {/* Charts Section */}
        <div className="mb-8">
          <ScanAnalyticsChart />
        </div>

        {/* Recent QR Codes & Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Recent QR Codes */}
          <div className="xl:col-span-2">
            <Card>
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">{t('dashboard.recent_qr_codes')}</h3>
                  <Badge variant="outline" data-testid="view-all-link">
                    {t('dashboard.view_all')}
                  </Badge>
                </div>
              </div>
              <div className="p-6">
                <QRCodeTable qrCodes={recentQrCodes} isLoading={qrCodesLoading} />
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Activation Key Form */}
            <ActivationKeyForm />

            {/* Recent Activity */}
            <Card>
              <div className="p-6 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">{t('dashboard.recent_activity')}</h3>
              </div>
              <div className="p-6 space-y-4">
                {mockActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 ${activity.iconColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <activity.icon className="text-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{activity.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.description} • {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
