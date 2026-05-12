import pandas as pd
import matplotlib
matplotlib.use('Agg') # Necessary for server environments without GUI
import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64
import os

class AnalyticsService:
    def __init__(self, data_path="backend/data/traffic_data.csv"):
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.data_path = os.path.join(base_dir, "data", "traffic_data.csv")

    def _get_data(self):
        from app.services.database_service import DatabaseService
        df = DatabaseService.get_all_records_df()
        if df.empty:
            return None
        return df

    def _fig_to_base64(self, fig):
        buf = io.BytesIO()
        fig.savefig(buf, format="png", bbox_inches='tight', dpi=100)
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode("utf-8")
        plt.close(fig)
        return f"data:image/png;base64,{img_base64}"

    def generate_hourly_trend(self):
        """Generates a line chart showing average traffic level per hour."""
        df = self._get_data()
        if df is None: return None

        # Group by hour and calculate average traffic level (0=Low, 1=Medium, 2=High)
        hourly_avg = df.groupby('hour')['traffic_level'].mean().reset_index()

        fig, ax = plt.subplots(figsize=(8, 4))
        sns.lineplot(data=hourly_avg, x='hour', y='traffic_level', marker='o', ax=ax, color='#2196F3', linewidth=2)
        
        ax.set_title('Average Traffic Level by Hour of Day')
        ax.set_xlabel('Hour (0-23)')
        ax.set_ylabel('Traffic Level (0=Low, 2=High)')
        ax.set_xticks(range(0, 24, 2))
        ax.set_yticks([0, 1, 2])
        ax.set_yticklabels(['Low', 'Medium', 'High'])
        ax.grid(True, linestyle='--', alpha=0.7)

        return self._fig_to_base64(fig)

    def generate_daily_trend(self):
        """Generates a bar chart showing average traffic level per day."""
        df = self._get_data()
        if df is None: return None

        # Group by day
        daily_avg = df.groupby('day_of_week')['traffic_level'].mean().reset_index()
        
        # Map integers to day names
        days = {0: 'Mon', 1: 'Tue', 2: 'Wed', 3: 'Thu', 4: 'Fri', 5: 'Sat', 6: 'Sun'}
        daily_avg['day_name'] = daily_avg['day_of_week'].map(days)

        fig, ax = plt.subplots(figsize=(8, 4))
        sns.barplot(data=daily_avg, x='day_name', y='traffic_level', ax=ax, palette='viridis')
        
        ax.set_title('Average Traffic Level by Day of Week')
        ax.set_xlabel('Day')
        ax.set_ylabel('Traffic Level (0=Low, 2=High)')
        ax.set_yticks([0, 1, 2])
        ax.set_yticklabels(['Low', 'Medium', 'High'])

        return self._fig_to_base64(fig)

    def get_analytics_graphs(self):
        """Returns both graphs as base64 strings."""
        return {
            "hourly_trend_base64": self.generate_hourly_trend(),
            "daily_trend_base64": self.generate_daily_trend()
        }
