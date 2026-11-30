from supabase import create_client, Client
from config import config
from utils.logger import get_logger

logger = get_logger("database.supabase")

supabase_client: Client = None

if config.SUPABASE_URL and config.SUPABASE_KEY:
    try:
        supabase_client = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)
        logger.info("Supabase client initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to initialize Supabase client: {e}")
else:
    logger.warning("Supabase URL or Key is missing. Running in local mock-database mode.")
